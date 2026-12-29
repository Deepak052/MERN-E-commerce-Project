import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [productsCount, setProductsCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [rzpConnected, setRzpConnected] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prodRes, orderRes, settingsRes] = await Promise.all([
          api.get('/products'),
          api.get('/orders'),
          api.get('/store-settings').catch(() => ({ data: { hasSecret: false } })) // Fallback if settings fails/unauthorized for employees
        ]);

        const products = prodRes.data?.data || prodRes.data?.products || (Array.isArray(prodRes.data) ? prodRes.data : []);
        setProductsCount(products.length);

        const orders = orderRes.data?.data || orderRes.data?.orders || (Array.isArray(orderRes.data) ? orderRes.data : []);
        setOrdersCount(orders.length);

        const settings = settingsRes.data?.data || settingsRes.data;
        setRzpConnected(settings?.hasSecret || false);
      } catch (err) {
        toast.error('Failed to load dashboard stats');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-indigo-400">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Products Active</span>
          <span className="text-4xl font-extrabold text-white mt-2 block">{productsCount}</span>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Total Orders</span>
          <span className="text-4xl font-extrabold text-white mt-2 block">{ordersCount}</span>
        </div>
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Payment Gateway</span>
          <span className="text-sm font-bold text-white mt-3 flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${rzpConnected ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {rzpConnected ? 'Razorpay Connected' : 'Payments Offline'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
