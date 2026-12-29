import { useState, useEffect } from 'react';
import { FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Categories = () => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  // Form toggles
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showEditCatModal, setShowEditCatModal] = useState(false);

  // Inputs: Add Category
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatParent, setNewCatParent] = useState('');
  const [newCatBanner, setNewCatBanner] = useState('');
  const [newCatThumbnail, setNewCatThumbnail] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('');

  const [newCatBannerFile, setNewCatBannerFile] = useState(null);
  const [newCatThumbnailFile, setNewCatThumbnailFile] = useState(null);
  const [newCatIconFile, setNewCatIconFile] = useState(null);

  // Inputs: Edit Category
  const [editCatId, setEditCatId] = useState('');
  const [editCatName, setEditCatName] = useState('');
  const [editCatSlug, setEditCatSlug] = useState('');
  const [editCatParent, setEditCatParent] = useState('');
  const [editCatBanner, setEditCatBanner] = useState('');
  const [editCatThumbnail, setEditCatThumbnail] = useState('');
  const [editCatIcon, setEditCatIcon] = useState('');

  const [editCatBannerFile, setEditCatBannerFile] = useState(null);
  const [editCatThumbnailFile, setEditCatThumbnailFile] = useState(null);
  const [editCatIconFile, setEditCatIconFile] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/categories');
      const items = data.data || (Array.isArray(data) ? data : []);
      setCategories(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const validateAndSetFile = (e, setter) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds the 5MB limit.');
      e.target.value = null;
      return;
    }

    const allowedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedFormats.includes(file.type)) {
      toast.error('Invalid format. Please select JPG, PNG, or WEBP.');
      e.target.value = null;
      return;
    }

    setter(file);
    toast.success(`${file.name} ready for upload.`);
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('name', newCatName);
      formData.append('slug', newCatSlug);
      if (newCatParent) {
        formData.append('parentCategory', newCatParent);
      }

      if (newCatBannerFile) {
        formData.append('banner', newCatBannerFile);
      } else if (newCatBanner) {
        formData.append('banner', newCatBanner);
      }

      if (newCatThumbnailFile) {
        formData.append('thumbnail', newCatThumbnailFile);
      } else if (newCatThumbnail) {
        formData.append('thumbnail', newCatThumbnail);
      }

      if (newCatIconFile) {
        formData.append('icon', newCatIconFile);
      } else if (newCatIcon) {
        formData.append('icon', newCatIcon);
      }

      await api.post('/categories', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Category successfully added.');
      setShowCategoryModal(false);
      setNewCatName('');
      setNewCatSlug('');
      setNewCatParent('');
      setNewCatBanner('');
      setNewCatThumbnail('');
      setNewCatIcon('');
      setNewCatBannerFile(null);
      setNewCatThumbnailFile(null);
      setNewCatIconFile(null);
      fetchCategories();
    } catch (err) {
      console.error('Failed to add category:', err);
      toast.error(err.response?.data?.message || 'Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCategoryClick = (cat) => {
    setEditCatId(cat._id);
    setEditCatName(cat.name);
    setEditCatSlug(cat.slug);
    setEditCatParent(cat.parentCategory?._id || cat.parentCategory || '');
    setEditCatBanner(cat.banner || '');
    setEditCatThumbnail(cat.thumbnail || '');
    setEditCatIcon(cat.icon || '');
    setEditCatBannerFile(null);
    setEditCatThumbnailFile(null);
    setEditCatIconFile(null);
    setShowEditCatModal(true);
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('name', editCatName);
      formData.append('slug', editCatSlug);
      formData.append('parentCategory', editCatParent || '');

      if (editCatBannerFile) {
        formData.append('banner', editCatBannerFile);
      } else {
        formData.append('banner', editCatBanner);
      }

      if (editCatThumbnailFile) {
        formData.append('thumbnail', editCatThumbnailFile);
      } else {
        formData.append('thumbnail', editCatThumbnail);
      }

      if (editCatIconFile) {
        formData.append('icon', editCatIconFile);
      } else {
        formData.append('icon', editCatIcon);
      }

      await api.put(`/categories/${editCatId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Category updated successfully.');
      setShowEditCatModal(false);
      setEditCatBannerFile(null);
      setEditCatThumbnailFile(null);
      setEditCatIconFile(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      setLoading(true);
      await api.delete(`/categories/${id}`);
      toast.success('Category successfully deleted.');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-white">Categories Directory</h1>
        <button
          onClick={() => setShowCategoryModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all"
        >
          <FiPlus /> Add Category
        </button>
      </div>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Thumbnail</th>
              <th className="p-5">Name</th>
              <th className="p-5">Slug</th>
              <th className="p-5">Parent Category (Subcategory)</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {categories.map((c) => (
              <tr key={c._id} className="hover:bg-slate-800/20">
                <td className="p-5">
                  {c.thumbnail || c.banner ? (
                    <img src={c.thumbnail || c.banner} alt={c.name} className="h-10 w-10 object-cover rounded-lg border border-slate-850" />
                  ) : (
                    <span className="text-slate-600 text-xs italic">No image</span>
                  )}
                </td>
                <td className="p-5 font-bold text-white">{c.name}</td>
                <td className="p-5 font-mono text-xs">{c.slug}</td>
                <td className="p-5">
                  {c.parentCategory ? (
                    <span className="bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full text-xs font-semibold">
                      Sub of {c.parentCategory.name || c.parentCategory}
                    </span>
                  ) : (
                    <span className="text-slate-500 text-xs italic">Root Category</span>
                  )}
                </td>
                <td className="p-5 text-right space-x-3">
                  <button
                    onClick={() => handleEditCategoryClick(c)}
                    className="text-indigo-400 hover:text-indigo-200 font-bold transition-all text-xs border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 rounded-lg"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(c._id)}
                    className="text-red-400 hover:text-red-200 font-bold transition-all text-xs border border-red-500/20 bg-red-500/10 px-3 py-1 rounded-lg"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold text-white mb-5">Add Category</h2>
            <form onSubmit={handleCreateCategory} className="space-y-4">
              <input type="text" placeholder="Category Name" value={newCatName} onChange={(e) => { setNewCatName(e.target.value); setNewCatSlug(e.target.value.toLowerCase().replace(/ /g, '-')); }} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <input type="text" placeholder="Slug" value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              
              <select value={newCatParent} onChange={(e) => setNewCatParent(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500">
                <option value="">Select Parent Category (Convert to Subcategory)</option>
                {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
              </select>

              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-semibold">Visual Assets</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Banner Image (upload or enter URL)</label>
                  <input type="file" onChange={(e) => validateAndSetFile(e, setNewCatBannerFile)} className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none mb-2" />
                  <input type="text" placeholder="https://banner.png" value={newCatBanner} onChange={(e) => setNewCatBanner(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Thumbnail (upload or enter URL)</label>
                  <input type="file" onChange={(e) => validateAndSetFile(e, setNewCatThumbnailFile)} className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none mb-2" />
                  <input type="text" placeholder="https://thumbnail.png" value={newCatThumbnail} onChange={(e) => setNewCatThumbnail(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Icon Indicator (upload or enter URL)</label>
                  <input type="file" onChange={(e) => validateAndSetFile(e, setNewCatIconFile)} className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none mb-2" />
                  <input type="text" placeholder="https://icon.png" value={newCatIcon} onChange={(e) => setNewCatIcon(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
              </div>

              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowCategoryModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Adding...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {showEditCatModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold text-white mb-5">Edit Category / Subcategory</h2>
            <form onSubmit={handleUpdateCategory} className="space-y-4">
              <input type="text" placeholder="Category Name" value={editCatName} onChange={(e) => { setEditCatName(e.target.value); setEditCatSlug(e.target.value.toLowerCase().replace(/ /g, '-')); }} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <input type="text" placeholder="Slug" value={editCatSlug} onChange={(e) => setEditCatSlug(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              
              <select value={editCatParent} onChange={(e) => setEditCatParent(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500">
                <option value="">Select Parent Category (Convert to Subcategory)</option>
                {categories.filter(cat => cat._id !== editCatId).map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
              </select>

              <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950 space-y-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-semibold">Visual Assets</h3>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Banner Image (upload or enter URL)</label>
                  <input type="file" onChange={(e) => validateAndSetFile(e, setEditCatBannerFile)} className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none mb-2" />
                  <input type="text" placeholder="https://banner.png" value={editCatBanner} onChange={(e) => setEditCatBanner(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Thumbnail (upload or enter URL)</label>
                  <input type="file" onChange={(e) => validateAndSetFile(e, setEditCatThumbnailFile)} className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none mb-2" />
                  <input type="text" placeholder="https://thumbnail.png" value={editCatThumbnail} onChange={(e) => setEditCatThumbnail(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-semibold mb-1">Icon Indicator (upload or enter URL)</label>
                  <input type="file" onChange={(e) => validateAndSetFile(e, setEditCatIconFile)} className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none mb-2" />
                  <input type="text" placeholder="https://icon.png" value={editCatIcon} onChange={(e) => setEditCatIcon(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none" />
                </div>
              </div>

              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowEditCatModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Updating...' : 'Update'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
