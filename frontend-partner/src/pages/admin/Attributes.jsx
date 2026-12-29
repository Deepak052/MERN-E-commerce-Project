import { useState, useEffect } from 'react';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Attributes = () => {
  const [loading, setLoading] = useState(false);
  const [attributes, setAttributes] = useState([]);
  const [showAttrModal, setShowAttrModal] = useState(false);

  // Inputs: Add Attribute
  const [newAttrName, setNewAttrName] = useState('');
  const [newAttrCode, setNewAttrCode] = useState('');
  const [newAttrType, setNewAttrType] = useState('text');

  const fetchAttributes = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/attributes');
      const items = data.data || (Array.isArray(data) ? data : []);
      setAttributes(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load attributes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, []);

  const handleCreateAttribute = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await api.post('/attributes', {
        name: newAttrName,
        code: newAttrCode,
        type: newAttrType,
      });
      toast.success('Attribute successfully added.');
      setShowAttrModal(false);
      setNewAttrName('');
      setNewAttrCode('');
      setNewAttrType('text');
      fetchAttributes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add attribute');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-white">Custom Attributes</h1>
        <button
          onClick={() => setShowAttrModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all"
        >
          <FiPlus /> Add Attribute
        </button>
      </div>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Name</th>
              <th className="p-5">Code</th>
              <th className="p-5">Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {attributes.map((a) => (
              <tr key={a._id} className="hover:bg-slate-800/20">
                <td className="p-5 font-bold text-white">{a.name}</td>
                <td className="p-5 font-mono text-xs uppercase text-indigo-400">{a.code}</td>
                <td className="p-5 capitalize">{a.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Attribute Modal */}
      {showAttrModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-5">Add Custom Attribute</h2>
            <form onSubmit={handleCreateAttribute} className="space-y-4">
              <input type="text" placeholder="Attribute Name (e.g. Size)" value={newAttrName} onChange={(e) => setNewAttrName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <input type="text" placeholder="Attribute Code (e.g. size)" value={newAttrCode} onChange={(e) => setNewAttrCode(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <select value={newAttrType} onChange={(e) => setNewAttrType(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500">
                <option value="text">Text Option</option>
                <option value="color">Color Swatch</option>
                <option value="boolean">Yes/No Flag</option>
              </select>
              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowAttrModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Adding...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attributes;
