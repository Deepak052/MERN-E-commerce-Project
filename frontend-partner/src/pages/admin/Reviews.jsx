import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Reviews = () => {
  const [loading, setLoading] = useState(false);
  const [allReviews, setAllReviews] = useState([]);

  const fetchAllReviews = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/products');
      const items = data.data || data.products || (Array.isArray(data) ? data : []);
      let gathered = [];
      for (const p of items) {
        try {
          const res = await api.get(`/products/${p._id}/reviews`);
          const productReviews = res.data || [];
          gathered = gathered.concat(
            productReviews.map(r => ({ ...r, productName: p.name, productId: p._id }))
          );
        } catch (e) {
          console.error(e);
        }
      }
      setAllReviews(gathered);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const handleDeleteReview = async (productId, reviewId) => {
    if (!window.confirm('Are you sure you want to delete this customer review?')) return;
    try {
      setLoading(true);
      await api.delete(`/products/${productId}/reviews/${reviewId}`);
      toast.success('Review successfully deleted.');
      fetchAllReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-white">Reviews Moderation</h1>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Product</th>
              <th className="p-5">Rating</th>
              <th className="p-5">Comment</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {allReviews.map((r) => (
              <tr key={r._id} className="hover:bg-slate-800/20">
                <td className="p-5 font-bold text-white">{r.productName}</td>
                <td className="p-5 text-yellow-500 font-bold">{r.rating} ★</td>
                <td className="p-5 text-slate-300 italic">"{r.comment}"</td>
                <td className="p-5 text-right">
                  <button
                    onClick={() => handleDeleteReview(r.productId, r._id)}
                    className="text-red-500 hover:text-red-700 font-bold transition-all text-xs border border-red-500/20 bg-red-500/10 px-3 py-1 rounded-lg"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reviews;
