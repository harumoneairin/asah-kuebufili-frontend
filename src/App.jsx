import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './contexts/CartContext';
import { ProductProvider } from './contexts/ProductContext';
import {
    Header,
    HeroSection,
    ProductTicker,
    FeaturedProducts,
    LocationSections,
    Footer,
} from './components/customer';
import { AllMenuPage } from './pages/AllMenuPage';
import { CheckoutPage } from './pages/CheckoutPage';

// Untuk scroll ke paling atas tiap kali berpindah pages/routes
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

function App() {
    return (
        <BrowserRouter>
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
                            </Routes>
                        </main>

                        <Footer />
                    </div>
                </CartProvider>
            </ProductProvider>
        </BrowserRouter>
    );
}

export default App;
