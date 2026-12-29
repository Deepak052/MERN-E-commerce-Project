import { useState, useEffect } from 'react';
import { FiCreditCard } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Settings = () => {
  const [loading, setLoading] = useState(false);
  const [rzpKeyId, setRzpKeyId] = useState('');
  const [rzpKeySecret, setRzpKeySecret] = useState('');
  const [rzpConnected, setRzpConnected] = useState(false);

  const fetchStoreConfig = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/store-settings');
      const settings = data.data || data;
      setRzpKeyId(settings.razorpayKeyId || '');
      setRzpConnected(settings.hasSecret || false);
    } catch (err) {
      toast.error('Failed to load store configuration');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreConfig();
  }, []);

  const handleSavePaymentKeys = async (e) => {
    e.preventDefault();
    if (!rzpKeyId || !rzpKeySecret) {
      toast.error('Razorpay Key ID and Secret are required to connect.');
      return;
    }
    try {
      setLoading(true);
      await api.put('/store-settings', {
        razorpayKeyId: rzpKeyId,
        razorpayKeySecret: rzpKeySecret,
      });
      toast.success('Razorpay merchant account successfully connected.');
      fetchStoreConfig();
      setRzpKeySecret(''); // Clear password field on success
    } catch (err) {
      toast.error(err.response?.data?.message || 'Connection test failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-xl space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-2">
          <FiCreditCard className="text-indigo-400" /> Razorpay Integration (Merchant Keys)
        </h2>
        <div className="text-slate-400 text-xs mt-1 mb-6">
          Connection Status: {' '}
          <span className={`font-semibold ${rzpConnected ? 'text-emerald-400' : 'text-red-400'}`}>
            {rzpConnected ? 'Razorpay Connected' : 'Payments Offline'}
          </span>
        </div>
        <form onSubmit={handleSavePaymentKeys} className="space-y-4 mt-6">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Razorpay Key ID</label>
            <input
              type="text"
              placeholder="rzp_test_..."
              value={rzpKeyId}
              onChange={(e) => setRzpKeyId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-slate-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Razorpay Key Secret</label>
            <input
              type="password"
              placeholder="Secret Key"
              value={rzpKeySecret}
              onChange={(e) => setRzpKeySecret(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder-slate-600"
            />
          </div>
          <button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-xl transition-all">
            {loading ? 'Verifying keys...' : 'Connect Razorpay'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
