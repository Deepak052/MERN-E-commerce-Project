import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy-loaded pages
const Home = lazy(() => import('./pages/Home'));
const CustomerLogin = lazy(() => import('./pages/auth/CustomerLogin'));
const CustomerRegister = lazy(() => import('./pages/auth/CustomerRegister'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const MyOrders = lazy(() => import('./pages/MyOrders'));
const Wishlist = lazy(() => import('./pages/Wishlist'));

// Newly created enterprise pages
const Categories = lazy(() => import('./pages/Categories'));
const Search = lazy(() => import('./pages/Search'));
const Profile = lazy(() => import('./pages/Profile'));
const Address = lazy(() => import('./pages/Address'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const Support = lazy(() => import('./pages/Support'));
const Notifications = lazy(() => import('./pages/Notifications'));
const StaticPages = lazy(() => import('./pages/StaticPages'));
const ErrorPages = lazy(() => import('./pages/ErrorPages'));

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="flex flex-col min-h-screen bg-white text-gray-900 font-sans antialiased selection:bg-black selection:text-white">
        <Navbar />

        <main className="flex-1 flex flex-col">
          <ErrorBoundary>
            <Suspense fallback={<Loader fullPage />}>
              <Routes>
                {/* Core Catalog & Storefront Pages */}
                <Route path="/" element={<Home />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/search" element={<Search />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                
                {/* Customer Session Gateways */}
                <Route path="/login" element={<CustomerLogin />} />
                <Route path="/register" element={<CustomerRegister />} />
                <Route path="/signup" element={<Navigate to="/register" replace />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                {/* Gated Protected Customer Routes */}
                <Route path="/checkout" element={<ProtectedRoute allowedRoles={['customer']}><Checkout /></ProtectedRoute>} />
                <Route path="/order-success/:id" element={<ProtectedRoute allowedRoles={['customer']}><OrderSuccess /></ProtectedRoute>} />
                <Route path="/my-orders" element={<ProtectedRoute allowedRoles={['customer']}><MyOrders /></ProtectedRoute>} />
                <Route path="/wishlist" element={<ProtectedRoute allowedRoles={['customer']}><Wishlist /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute allowedRoles={['customer']}><Profile /></ProtectedRoute>} />
                <Route path="/address" element={<ProtectedRoute allowedRoles={['customer']}><Address /></ProtectedRoute>} />
                <Route path="/notifications" element={<ProtectedRoute allowedRoles={['customer']}><Notifications /></ProtectedRoute>} />

                {/* Static Pages */}
                <Route path="/about" element={<StaticPages />} />
                <Route path="/privacy" element={<StaticPages />} />
                <Route path="/terms" element={<StaticPages />} />
                <Route path="/faq" element={<StaticPages />} />
                <Route path="/contact" element={<StaticPages />} />
                <Route path="/support" element={<Support />} />

                {/* Error Templates */}
                <Route path="/403" element={<ErrorPages />} />
                <Route path="/500" element={<ErrorPages />} />
                <Route path="/maintenance" element={<ErrorPages />} />
                <Route path="/offline" element={<ErrorPages />} />
                <Route path="*" element={<ErrorPages />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;