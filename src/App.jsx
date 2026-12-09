import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './customer/contexts/StoreContext';
import { ProductProvider } from './customer/contexts/ProductContext';
import { CartProvider } from './customer/contexts/CartContext';
import {
    Header,
    HeroSection,
    ProductTicker,
    FeaturedProducts,
    LocationSections,
    Footer,
} from './customer/components/customer';
import { AllMenuPage } from './customer/pages/AllMenuPage';
import { CheckoutPage } from './customer/pages/CheckoutPage';
import { OrderStatusPage } from './customer/pages/OrderStatusPage';

function ScrollToTop() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return null;
}

function HomePage() {
    return (
        <>
            <HeroSection />
            <ProductTicker />
            <FeaturedProducts />
            <LocationSections />
        </>
    );
}

/**
 * Routing khusus sisi Pembeli (Customer-Facing).
 * Catatan integrasi tim: Rute /admin/* sengaja tidak dibuat di sini karena menjadi
 * tanggung jawab anggota tim yang mengerjakan halaman Admin.
 */
function App() {
    return (
        <BrowserRouter>
            <StoreProvider>
                <ProductProvider>
                    <CartProvider>
                        <ScrollToTop />
                        <div className="flex min-h-screen flex-col overflow-x-clip bg-cream text-ink">
                            <Header />

                            <main className="flex-1">
                                <Routes>
                                    <Route path="/" element={<HomePage />} />
                                    <Route path="/menu" element={<AllMenuPage />} />
                                    <Route path="/checkout" element={<CheckoutPage />} />
                                    <Route path="/orders" element={<OrderStatusPage />} />
                                    <Route path="/orders/:orderCode" element={<OrderStatusPage />} />
                                </Routes>
                            </main>

                            <Footer />
                        </div>
                    </CartProvider>
                </ProductProvider>
            </StoreProvider>
        </BrowserRouter>
    );
}

export default App;
