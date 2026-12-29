import { useState, useEffect } from 'react';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Brands = () => {
  const [loading, setLoading] = useState(false);
  const [brands, setBrands] = useState([]);
  const [showBrandModal, setShowBrandModal] = useState(false);

  // Inputs: Add Brand
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandCountry, setNewBrandCountry] = useState('');
  const [newBrandWebsite, setNewBrandWebsite] = useState('');

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/brands');
      const items = data.data || (Array.isArray(data) ? data : []);
      setBrands(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleCreateBrand = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/brands', {
        name: newBrandName,
        country: newBrandCountry || undefined,
        website: newBrandWebsite || undefined,
      });
      toast.success('Brand successfully added.');
      setShowBrandModal(false);
      setNewBrandName('');
      setNewBrandCountry('');
      setNewBrandWebsite('');
      fetchBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add brand');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-white">Brand Directory</h1>
        <button
          onClick={() => setShowBrandModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all"
        >
          <FiPlus /> Add Brand
        </button>
      </div>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Name</th>
              <th className="p-5">Country</th>
              <th className="p-5">Website</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {brands.map((b) => (
              <tr key={b._id} className="hover:bg-slate-800/20">
                <td className="p-5 font-bold text-white">{b.name}</td>
                <td className="p-5">{b.country || 'N/A'}</td>
                <td className="p-5 text-indigo-400">{b.website || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Brand Modal */}
      {showBrandModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">Add Brand</h2>
            <form onSubmit={handleCreateBrand} className="space-y-4">
              <input type="text" placeholder="Brand Name" value={newBrandName} onChange={(e) => setNewBrandName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <input type="text" placeholder="Country" value={newBrandCountry} onChange={(e) => setNewBrandCountry(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" />
              <input type="text" placeholder="Website" value={newBrandWebsite} onChange={(e) => setNewBrandWebsite(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" />
              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowBrandModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Adding...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Brands;
