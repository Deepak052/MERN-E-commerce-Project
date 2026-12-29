import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded views
const VendorLogin = lazy(() => import('./pages/VendorLogin'));
const VendorRegister = lazy(() => import('./pages/VendorRegister'));
const AdminConsole = lazy(() => import('./pages/AdminConsole'));

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
        <Suspense fallback={
          <div className="flex h-screen items-center justify-center bg-slate-950">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          </div>
        }>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<VendorLogin />} />
            <Route path="/register" element={<VendorRegister />} />

            {/* Legacy Compatibility Redirects */}
            <Route path="/vendor/login" element={<Navigate to="/login" replace />} />
            <Route path="/vendor/register" element={<Navigate to="/register" replace />} />

            {/* Protected Admin Workspace */}
            <Route
              path="/console/*"
              element={
                <ProtectedRoute allowedRoles={['superadmin', 'admin', 'employee']}>
                  <AdminConsole />
                </ProtectedRoute>
              }
            />

            {/* Default Routing Resolution */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
        
        {/* React Hot Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1e293b',
              color: '#f8fafc',
              border: '1px solid #334155',
            },
          }}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
