import { createContext, useState, useContext, useCallback, useEffect, useRef } from 'react';
import { getStoreSettings } from '../services/storeService';
import { STORE, buildWhatsappUrl, formatWhatsappLabel } from '../utils/format';

const StoreContext = createContext();

export function StoreProvider({ children }) {
    const [storeSettings, setStoreSettings] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const isMountedRef = useRef(true);

    useEffect(() => {
        isMountedRef.current = true;

        async function loadInitialSettings() {
            try {
                const data = await getStoreSettings();
                if (isMountedRef.current) {
                    setStoreSettings(data);
                    setError(null);
                }
            } catch (err) {
                if (isMountedRef.current) {
                    const apiMessage = err?.response?.data?.error?.message;
                    setError(apiMessage || err.message || 'Gagal memuat pengaturan toko');
                }
            } finally {
                if (isMountedRef.current) {
                    setIsLoading(false);
                }
            }
        }

        loadInitialSettings();

        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const refetch = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getStoreSettings();
            if (isMountedRef.current) {
                setStoreSettings(data);
            }
        } catch (err) {
            if (isMountedRef.current) {
                const apiMessage = err?.response?.data?.error?.message;
                setError(apiMessage || err.message || 'Gagal memuat pengaturan toko');
            }
        } finally {
            if (isMountedRef.current) {
                setIsLoading(false);
            }
        }
    }, []);

    // Default dianggap buka saat masih loading agar UI tidak berkedip pesan tutup palsu.
    const isStoreOpen = storeSettings ? Boolean(storeSettings.is_open) : true;
    const closedMessage =
        storeSettings?.closed_message || 'Maaf, toko sedang tutup sementara.';
    const pickupNote = storeSettings?.pickup_note || '';
    const paymentInfo = storeSettings?.payment_info ?? null;
    const sellerWhatsapp = storeSettings?.seller_whatsapp || '';

    const whatsappUrl = sellerWhatsapp
        ? buildWhatsappUrl(sellerWhatsapp)
        : STORE.whatsappUrl;
    const whatsappLabel = sellerWhatsapp
        ? formatWhatsappLabel(sellerWhatsapp)
        : STORE.whatsappLabel;

    return (
        <StoreContext.Provider
            value={{
                storeSettings,
                isStoreOpen,
                closedMessage,
                pickupNote,
                paymentInfo,
                sellerWhatsapp,
                whatsappUrl,
                whatsappLabel,
                isLoading,
                error,
                refetch,
            }}
        >
            {children}
        </StoreContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
    const context = useContext(StoreContext);
    if (!context) {
        throw new Error('useStore harus digunakan di dalam <StoreProvider>');
    }
    return context;
}
