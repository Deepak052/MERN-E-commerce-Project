import { useState, useEffect } from 'react';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Coupons = () => {
  const [loading, setLoading] = useState(false);
  const [coupons, setCoupons] = useState([]);
  const [showCouponModal, setShowCouponModal] = useState(false);

  // Inputs: Add Coupon
  const [newCopCode, setNewCopCode] = useState('');
  const [newCopType, setNewCopType] = useState('percentage');
  const [newCopValue, setNewCopValue] = useState(0);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/coupons');
      const items = data.data || (Array.isArray(data) ? data : []);
      setCoupons(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products?limit=100');
      const items = data.data || data.products || (Array.isArray(data) ? data : []);
      setProducts(items);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCoupons();
    fetchProducts();
  }, []);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/coupons', { 
        code: newCopCode, 
        type: newCopType, 
        value: Number(newCopValue),
        applicableProducts: selectedProductId ? [selectedProductId] : []
      });
      toast.success('Coupon successfully added.');
      setShowCouponModal(false);
      setNewCopCode('');
      setNewCopType('percentage');
      setNewCopValue(0);
      setSelectedProductId('');
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add coupon');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-white">Discount Coupons</h1>
        <button
          onClick={() => setShowCouponModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all"
        >
          <FiPlus /> Add Coupon
        </button>
      </div>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Code</th>
              <th className="p-5">Type</th>
              <th className="p-5">Value</th>
              <th className="p-5">Applicability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {coupons.map((c) => (
              <tr key={c._id} className="hover:bg-slate-800/20">
                <td className="p-5 font-bold text-white uppercase">{c.code}</td>
                <td className="p-5 capitalize">{c.type}</td>
                <td className="p-5 font-semibold text-slate-200">
                  {c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}
                </td>
                <td className="p-5">
                  {c.applicableProducts && c.applicableProducts.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-bold uppercase w-fit">
                        Product Restricted
                      </span>
                      <span className="text-xs text-slate-400 line-clamp-1 max-w-[200px]" title={c.applicableProducts.map(p => p.name || p).join(', ')}>
                        {c.applicableProducts[0].name || 'Product'}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 font-bold uppercase">
                      Storewide (All Products)
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Coupon Modal */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">Add Coupon</h2>
            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <input type="text" placeholder="Code (e.g. SUMMER10)" value={newCopCode} onChange={(e) => setNewCopCode(e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <select value={newCopType} onChange={(e) => setNewCopType(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
              <input type="number" placeholder="Value" value={newCopValue} onChange={(e) => setNewCopValue(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Restricted to Product (Optional)</label>
                <select 
                  value={selectedProductId} 
                  onChange={(e) => setSelectedProductId(e.target.value)} 
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs focus:outline-none text-white focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">-- Apply to All Products (Storewide) --</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name || p.title} (₹{p.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowCouponModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Adding...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
