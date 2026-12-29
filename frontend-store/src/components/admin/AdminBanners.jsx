import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminBanners, createBanner, updateBanner, deleteBanner } from '../../redux/adminLayoutSlice';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import Loader from '../Loader';
import toast from 'react-hot-toast';

const AdminBanners = () => {
  const dispatch = useDispatch();
  const { banners, loading } = useSelector((state) => state.adminLayout);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '', subtitle: '', discountPercent: '', link: '', type: 'hero_slider', isActive: true
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminBanners());
  }, [dispatch]);

  const handleOpenModal = (banner = null) => {
    if (banner) {
      setEditingBanner(banner);
      setFormData({
        title: banner.title || '',
        subtitle: banner.subtitle || '',
        discountPercent: banner.discountPercent || '',
        link: banner.link || '',
        type: banner.type || 'hero_slider',
        isActive: banner.isActive !== undefined ? banner.isActive : true
      });
      setImageFile(null); // Reset file input when editing
    } else {
      setEditingBanner(null);
      setFormData({ title: '', subtitle: '', discountPercent: '', link: '', type: 'hero_slider', isActive: true });
      setImageFile(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBanner(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('subtitle', formData.subtitle);
    submitData.append('discountPercent', formData.discountPercent);
    submitData.append('link', formData.link);
    submitData.append('type', formData.type);
    submitData.append('isActive', formData.isActive);
    if (imageFile) {
        submitData.append('image', imageFile);
    }

    try {
        if (editingBanner) {
          await dispatch(updateBanner({ id: editingBanner._id, bannerData: submitData })).unwrap();
          toast.success('Banner updated');
        } else {
          if (!imageFile) {
              toast.error('Please select an image');
              return;
          }
          await dispatch(createBanner(submitData)).unwrap();
          toast.success('Banner created');
        }
        handleCloseModal();
    } catch (error) {
        toast.error(error || 'Failed to save banner');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this banner?')) {
      await dispatch(deleteBanner(id)).unwrap();
      toast.success('Banner deleted');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-gray-900">Manage Banners & Layout</h2>
        <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition flex items-center gap-2 shadow-sm">
          <FiPlus /> Add Banner
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {loading ? <Loader /> : (
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-semibold tracking-wider">Image</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Title</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Type</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {banners?.map((banner) => (
                  <tr key={banner._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <img src={banner.image || 'https://via.placeholder.com/80x40'} alt={banner.title} className="w-20 h-10 object-cover rounded border border-gray-200" />
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{banner.title || 'No Title'}</td>
                    <td className="px-6 py-4">
                       <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                         {banner.type}
                       </span>
                    </td>
                    <td className="px-6 py-4">
                      {banner.isActive ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active</span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Inactive</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleOpenModal(banner)} className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(banner._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!banners || banners.length === 0) && (
                  <tr>
                     <td colSpan="5" className="px-6 py-8 text-center text-gray-500 font-medium">No banners found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Basic Mock Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">{editingBanner ? 'Edit Banner' : 'New Banner'}</h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600"><FiTrash2 className="hidden" /> &times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link URL</label>
                <input type="text" required value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image {editingBanner && '(Leave blank to keep current)'}</label>
                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-primary-500 focus:border-primary-500">
                    <option value="hero_slider">Hero Slider</option>
                    <option value="promo_bar">Promo Bar</option>
                    <option value="nav_link">Nav Link</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select value={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.value === 'true'})} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-primary-500 focus:border-primary-500">
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 text-white bg-primary-600 rounded-lg hover:bg-primary-700 font-medium shadow-sm">{editingBanner ? 'Save Changes' : 'Create Banner'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBanners;
