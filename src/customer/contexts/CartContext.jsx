import { createContext, useState, useContext, useMemo, useEffect } from 'react';
import { UUID_REGEX } from '../utils/format';

const CartContext = createContext();
const CART_STORAGE_KEY = 'kuebufili_cart';

function sanitizeStoredCart(items) {
    if (!Array.isArray(items)) return [];
    // Bersihkan item sisa mockProducts lama (misal 'prod-001' / 'var-01')
    // karena POST /orders di backend wajib menerima UUID yang valid dari Supabase.
    return items.filter(
        (item) =>
            item &&
            UUID_REGEX.test(String(item.product_id || '')) &&
            UUID_REGEX.test(String(item.variant_id || '')) &&
            Number.isInteger(item.box_count) &&
            item.box_count >= 1,
    );
}

export function CartProvider({ children }) {
    const [cart, setCart] = useState(() => {
        try {
            const savedCart = localStorage.getItem(CART_STORAGE_KEY);
            return savedCart ? sanitizeStoredCart(JSON.parse(savedCart)) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch {
            // Abaikan error quota / private browsing
        }
    }, [cart]);

    // Pasangan product_id + variant_id yang sama digabung menjadi satu baris (aturan kontrak API)
    const addToCart = (product, variant, boxCount = 1) => {
        if (!product?.id || !variant?.id || boxCount < 1) return;

        setCart((prevCart) => {
            const existingIndex = prevCart.findIndex(
                (item) => item.product_id === product.id && item.variant_id === variant.id,
            );

            if (existingIndex > -1) {
                const updatedCart = [...prevCart];
                updatedCart[existingIndex] = {
                    ...updatedCart[existingIndex],
                    product_name: product.name,
                    image_url: product.image_url ?? null,
                    flavor: variant.flavor,
                    pcs_per_box: variant.pcs_per_box,
                    price: variant.price,
                    box_count: updatedCart[existingIndex].box_count + boxCount,
                };
                return updatedCart;
            }

            const newItem = {
                product_id: product.id,
                variant_id: variant.id,
                product_name: product.name,
                image_url: product.image_url ?? null,
                flavor: variant.flavor,
                pcs_per_box: variant.pcs_per_box,
                price: variant.price,
                box_count: boxCount,
            };
            return [...prevCart, newItem];
        });
    };

    const removeFromCart = (product_id, variant_id) => {
        setCart((prevCart) =>
            prevCart.filter(
                (item) => !(item.product_id === product_id && item.variant_id === variant_id),
            ),
        );
    };

    const updateBoxCount = (product_id, variant_id, newBoxCount) => {
        if (newBoxCount <= 0) {
            removeFromCart(product_id, variant_id);
            return;
        }

        setCart((prevCart) =>
            prevCart.map((item) =>
                item.product_id === product_id && item.variant_id === variant_id
                    ? { ...item, box_count: newBoxCount }
                    : item,
            ),
        );
    };

    const clearCart = () => {
        setCart([]);
    };

    const totalBoxCount = useMemo(
        () => cart.reduce((total, item) => total + item.box_count, 0),
        [cart],
    );

    const totalPcsCount = useMemo(
        () => cart.reduce((total, item) => total + item.box_count * (item.pcs_per_box || 0), 0),
        [cart],
    );

    const totalPrice = useMemo(
        () => cart.reduce((total, item) => total + item.price * item.box_count, 0),
        [cart],
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                totalBoxCount,
                totalPcsCount,
                totalPrice,
                addToCart,
                updateBoxCount,
                removeFromCart,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart harus digunakan di dalam <CartProvider>');
    }
    return context;
}
