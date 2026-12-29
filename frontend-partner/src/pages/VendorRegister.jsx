import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiBriefcase, FiAlignLeft, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';

const VendorRegister = () => {
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && user.role === 'vendor') {
      navigate('/vendor');
    } else if (user && user.isVendorApproved) {
        setSubmitted(true);
    }
  }, [user, navigate]);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!storeName || !storeDescription) {
      toast.error('Please fill in all store details');
      return;
    }

    try {
      setLoading(true);
      await api.post('/vendors/apply', { storeName, storeDescription });
      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
     return (
        <div className="min-h-[80vh] flex items-center justify-center p-4">
            <div className="max-w-md w-full card p-8 text-center border-t-4 border-t-amber-500">
                <div className="bg-amber-500/20 p-4 rounded-full mb-4 inline-block">
                    <FiCheck className="h-10 w-10 text-amber-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Application Received</h2>
                <p className="text-gray-400 mb-6">Your vendor application is currently under review by our administration team. We will notify you once approved.</p>
                <button onClick={() => navigate('/')} className="btn-primary w-full">Return Home</button>
            </div>
        </div>
     )
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter">
      <div className="max-w-md w-full card p-8 sm:p-10 shadow-2xl border-t-4 border-t-amber-500">
        <div className="text-center mb-8">
          <div className="bg-amber-500/20 p-4 rounded-full mb-4 inline-block">
             <FiBriefcase className="h-8 w-8 text-amber-500" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2">Become a Vendor</h1>
          <p className="text-gray-400 text-sm">Join ShopSphere and start selling your products today.</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Store Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="My Awesome Store"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="input-field pl-10 focus:ring-amber-500"
                required
              />
              <FiBriefcase className="absolute left-3.5 top-3.5 text-gray-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Store Description</label>
            <div className="relative">
              <textarea
                placeholder="What type of products do you sell?"
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                className="input-field pl-10 focus:ring-amber-500 min-h-[100px] py-3"
                required
              />
              <FiAlignLeft className="absolute left-3.5 top-3.5 text-gray-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary bg-amber-600 hover:bg-amber-500 shadow-amber-500/30"
          >
            {loading ? 'Submitting Application...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VendorRegister;
