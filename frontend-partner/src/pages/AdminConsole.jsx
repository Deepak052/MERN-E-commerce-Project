import { useState, useEffect, lazy, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation, Routes, Route, Navigate } from 'react-router-dom';
import {
  FiGrid,
  FiShoppingBag,
  FiFolder,
  FiTruck,
  FiPercent,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiLayout,
  FiCheckSquare
} from 'react-icons/fi';
import api from '../services/api';
import { vendorLogout } from '../redux/vendorAuthSlice';

// Import Modular Components (Lazy Loaded)
const Dashboard = lazy(() => import('./admin/Dashboard'));
const Products = lazy(() => import('./admin/Products'));
const Categories = lazy(() => import('./admin/Categories'));
const Brands = lazy(() => import('./admin/Brands'));
const Attributes = lazy(() => import('./admin/Attributes'));
const Customers = lazy(() => import('./admin/Customers'));
const Wishlists = lazy(() => import('./admin/Wishlists'));
const Reviews = lazy(() => import('./admin/Reviews'));
const Orders = lazy(() => import('./admin/Orders'));
const Coupons = lazy(() => import('./admin/Coupons'));
const Staff = lazy(() => import('./admin/Staff'));
const Settings = lazy(() => import('./admin/Settings'));

const AdminConsole = () => {
  const [storeName, setStoreName] = useState('ShopSphere Store');
  const [loading, setLoading] = useState(false);
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse path to active tab
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentTab = pathParts[1] || 'dashboard';

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <FiGrid className="h-5 w-5" />, roles: ['superadmin', 'admin', 'employee'] },
    { id: 'products', label: 'Products', icon: <FiShoppingBag className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'products:view' },
    { id: 'categories', label: 'Categories', icon: <FiFolder className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'categories:view' },
    { id: 'brands', label: 'Brands', icon: <FiLayout className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'products:view' },
    { id: 'attributes', label: 'Attributes', icon: <FiSettings className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'products:view' },
    { id: 'customers', label: 'Customers', icon: <FiUsers className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'staff:view' },
    { id: 'wishlists', label: 'Wishlists', icon: <FiCheckSquare className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'products:view' },
    { id: 'reviews', label: 'Reviews Mod', icon: <FiSettings className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'products:view' },
    { id: 'orders', label: 'Orders', icon: <FiTruck className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'orders:view' },
    { id: 'coupons', label: 'Coupons', icon: <FiPercent className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'coupons:view' },
    { id: 'staff', label: 'Staff Access', icon: <FiUsers className="h-5 w-5" />, roles: ['superadmin', 'admin'], permission: 'staff:view' },
    { id: 'settings', label: 'Settings', icon: <FiSettings className="h-5 w-5" />, roles: ['superadmin'], permission: 'settings:view' },
  ];

  const hasAccess = (item) => {
    if (!user) return false;
    if (user.role === 'superadmin') return true;
    if (user.role === 'admin') {
      return item.roles.includes('admin') && item.id !== 'settings';
    }
    // Employee check
    return user.permissions && user.permissions.includes(item.permission);
  };

  const fetchStoreConfig = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/store-settings');
      const settings = data.data || data;
      setStoreName(settings.storeName || 'ShopSphere Store');
    } catch (err) {
      console.error('Failed to load store settings config in layout wrapper:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreConfig();
  }, []);

  const handleLogout = () => {
    dispatch(vendorLogout());
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <div className="flex-1 flex">
        {/* Sidebar Nav */}
        <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between">
          <div>
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
              <FiLayout className="h-8 w-8 text-indigo-500" />
              <div>
                <h2 className="font-extrabold text-white text-md truncate max-w-[150px]">
                  {storeName}
                </h2>
                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">
                  {user?.role}
                </span>
              </div>
            </div>
            <nav className="p-4 space-y-1">
              {sidebarItems.filter(hasAccess).map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate(`/console/${item.id}`)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                    currentTab === item.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {item.icon} {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 border-t border-slate-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-red-950 hover:text-red-400 text-slate-300 font-bold py-2.5 px-4 rounded-xl transition-all"
            >
              <FiLogOut /> Sign Out
            </button>
          </div>
        </aside>

        {/* Child Route content workspace */}
        <main className="flex-1 p-8 overflow-y-auto">
          <Suspense fallback={
            <div className="flex h-full items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
            </div>
          }>
            <Routes>
              <Route path="/" element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="categories" element={<Categories />} />
              <Route path="brands" element={<Brands />} />
              <Route path="attributes" element={<Attributes />} />
              <Route path="customers" element={<Customers />} />
              <Route path="wishlists" element={<Wishlists />} />
              <Route path="reviews" element={<Reviews />} />
              <Route path="orders" element={<Orders />} />
              <Route path="coupons" element={<Coupons />} />
              <Route path="staff" element={<Staff />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="dashboard" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default AdminConsole;
