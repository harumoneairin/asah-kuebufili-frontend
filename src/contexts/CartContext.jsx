import { createContext, useState, useContext, useMemo, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  // inisiasi cart dari storage, 
  // try/catch untuk handle error seperti corrupt JSON, quota exceeded, private browsing
  // fallback menggunakan [] karena array agar function map/reduce aman tanpa null-check
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('kuebufili_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // jika produk dan varian sama, maka digabung menjadi satu item, tambah box_count
  // beda varian it means that it's different item

  useEffect(() => {
    localStorage.setItem('kuebufili_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, variant, boxCount = 1) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) => item.product_id === product.id && item.variant_id === variant.id
      );

      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        updatedCart[existingIndex] = {
          ...updatedCart[existingIndex],
          box_count: updatedCart[existingIndex].box_count + boxCount,
        };
        return updatedCart;
      } else {
        const newItem = {
          product_id: product.id,
          variant_id: variant.id,
          product_name: product.name,
          image_url: product.image_url,
          flavor: variant.flavor,
          pcs_per_box: variant.pcs_per_box,
          price: variant.price,
          box_count: boxCount,
        };
        return [...prevCart, newItem];
      }
    });
  };

  const removeFromCart = (product_id, variant_id) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.product_id === product_id && item.variant_id === variant_id)
      )
    );
  };

  // hapus item jika di bawah 0, bukan hanya untuk menghindari bingung karena di keranjang itu 0 item, tetapi juga menghindari bug hitungan total
  const updateBoxCount = (product_id, variant_id, newBoxCount) => {
    if (newBoxCount <= 0) {
      removeFromCart(product_id, variant_id);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product_id === product_id && item.variant_id === variant_id
          ? { ...item, box_count: newBoxCount }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalBoxCount = useMemo(() => {
    return cart.reduce((total, item) => total + item.box_count, 0);
  }, [cart]);

  const totalPrice = useMemo(() => {
    return cart.reduce((total, item) => total + item.price * item.box_count, 0);
  }, [cart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalBoxCount,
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
