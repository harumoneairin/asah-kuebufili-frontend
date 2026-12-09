import { createContext, useState, useContext, useCallback, useEffect, useRef } from 'react';
import { getProducts } from '../services/productService';

const ProductContext = createContext();

export function ProductProvider({ children }) {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;

        async function loadProducts() {
            try {
                const data = await getProducts();
                if (isMountedRef.current) {
                    setProducts(data || []);
                    setError(null);
                }
            } catch (err) {
                if (isMountedRef.current) {
                    const apiMessage = err?.response?.data?.error?.message;
                    setError(apiMessage || err.message || 'Gagal memuat daftar menu');
                }
            } finally {
                if (isMountedRef.current) {
                    setIsLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const refetch = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getProducts();
            if (isMountedRef.current) {
                setProducts(data || []);
            }
        } catch (err) {
            if (isMountedRef.current) {
                const apiMessage = err?.response?.data?.error?.message;
                setError(apiMessage || err.message || 'Gagal memuat daftar menu');
            }
        } finally {
            if (isMountedRef.current) {
                setIsLoading(false);
            }
        }
    }, []);

    return (
        <ProductContext.Provider
            value={{
                products,
                isLoading,
                error,
                refetch,
            }}
        >
            {children}
        </ProductContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
    const context = useContext(ProductContext);
    if (!context) {
        throw new Error('useProducts harus digunakan di dalam <ProductProvider>');
    }
    return context;
}
