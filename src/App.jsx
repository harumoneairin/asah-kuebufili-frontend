import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Outlet, Navigate } from 'react-router-dom';

// admin imports
const AdminLayout = lazy(() => import('./admin/components/AdminLayout'));
const Dashboard = lazy(() => import('./admin/pages/Dashboard'));
const OrderDetail = lazy(() => import('./admin/pages/OrderDetail'));
const OrderList = lazy(() => import('./admin/pages/OrderList'));
const Login = lazy(() => import('./admin/pages/Login'));
const ProductForm = lazy(() => import('./admin/pages/ProductForm'));
const ProductList = lazy(() => import('./admin/pages/ProductList'));
const StoreSettings = lazy(() => import('./admin/pages/StoreSettings'));

// customer imports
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

// conver named export to default export in order to use code-splitting
const AllMenuPage = lazy(() =>
    import('./customer/pages/AllMenuPage').then((m) => ({ default: m.AllMenuPage }))
);

const CheckoutPage = lazy(() => 
    import('./customer/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage}))
);

const OrderStatusPage = lazy(() =>
    import('./customer/pages/OrderStatusPage').then((m)=> ({ default: m.OrderStatusPage})) 
);

function PageTitleManager() {
    const location = useLocation();

    useEffect(() => {
        if (location.pathname.startsWith('/admin')) {
            document.title = "Admin Kue Bu Fili";
        } else {
            document.title = "Kue Bu Fili · Pisang Bolen & Roti Rumahan Surabaya";
        }
    }, [location.pathname]);

    return null;
}

// Auto-scroll to topmost page every routes changes occurs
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
            <StoreProvider>
                <ProductProvider>
                    <CartProvider>
                        <ScrollToTop />
                        <PageTitleManager />
                        <div className="flex min-h-screen flex-col overflow-x-clip bg-cream text-ink">
                            <Suspense fallback={<div className='p-8 text-center text-sm opacity-60'>Memuat...</div>}>
                                <Routes>
                                    {/* ROUTE CUSTOMER */}
                                    <Route
                                    path="/"
                                    element={
                                        <>
                                            <Header />
                                            <main className='flex-1'><Outlet /></main>
                                            <Footer />
                                        </>
                                        }
                                    >
                                        <Route path="/" element={<HomePage />} />
                                        <Route path="/menu" element={<AllMenuPage />} />
                                        <Route path="/checkout" element={<CheckoutPage />} />
                                        <Route path="/orders" element={<OrderStatusPage />} />
                                        <Route path="/orders/:orderCode" element={<OrderStatusPage />} />
                                    </Route>

                                    {/* ROUTE ADMIN */}
                                    <Route path="/admin/login" element={<Login />} />
                                        <Route path="/admin" element={<AdminLayout />}>
                                        <Route index element={<Dashboard />} />
                                        <Route path="orders" element={<OrderList />} />
                                        <Route path="orders/:code" element={<OrderDetail />} />
                                        <Route path="products" element={<ProductList />} />
                                        <Route path="products/new" element={<ProductForm />} />
                                        <Route path="products/:id/edit" element={<ProductForm />} />
                                        <Route path="store-settings" element={<StoreSettings />} />
                                    </Route>

                                    {/* fallback */}
                                    <Route path="*" element={<Navigate to="/" replace />} />
                                </Routes>
                            </Suspense>
                        </div>
                    </CartProvider>
                </ProductProvider>
            </StoreProvider>
        </BrowserRouter>
    );
}

export default App;