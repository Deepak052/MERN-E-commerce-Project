import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Wishlists = () => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [customersList, setCustomersList] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, custRes] = await Promise.all([
        api.get('/products'),
        api.get('/users')
      ]);

      const items = prodRes.data.data || prodRes.data.products || (Array.isArray(prodRes.data) ? prodRes.data : []);
      setProducts(items);

      const customers = custRes.data.data || (Array.isArray(custRes.data) ? custRes.data : []);
      setCustomersList(customers);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load wishlist analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-white">Wishlist Analytics</h1>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Product Name</th>
              <th className="p-5">SKU</th>
              <th className="p-5">Popularity (Saves)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {products.map((p) => {
              const count = customersList.filter(c => c.wishlist && c.wishlist.includes(p._id)).length;
              return (
                <tr key={p._id} className="hover:bg-slate-800/20">
                  <td className="p-5 font-bold text-white">{p.name}</td>
                  <td className="p-5 font-mono text-xs">{p.sku || 'N/A'}</td>
                  <td className="p-5 text-indigo-400 font-extrabold">{count} Saves</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Wishlists;
