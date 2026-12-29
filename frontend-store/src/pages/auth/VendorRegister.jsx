import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiUser, FiBriefcase, FiFileText, FiPlusCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { vendorRegister, clearError } from '../../redux/authSlice';

const VendorRegister = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, error } = useSelector((state) => state.auth);
  // Default redirect for vendors might differ if you want a specific splash page, but '/' works for now, or '/vendor/dashboard'
  const redirect = location.search ? location.search.split('=')[1] : '/';

  useEffect(() => {
    // If successful, but they are pending, you might want to redirect them to a "Pending Approval" page later
    if (user && user.role === 'vendor') {
      toast.success('Vendor application submitted! Pending Admin approval.');
      navigate(redirect);
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [user, navigate, redirect, error, dispatch]);

  const submitHandler = (e) => {
    e.preventDefault();
    if (!name || !email || !password || !storeName) {
      toast.error('Please fill in all required fields');
      return;
    }
    dispatch(vendorRegister({ name, email, password, storeName, storeDescription }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter my-8">
      <div className="max-w-2xl w-full card p-8 sm:p-10 shadow-2xl shadow-black/50 border-t-4 border-t-purple-500">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white mb-2">Vendor Application</h1>
          <p className="text-gray-400 text-sm">Apply to sell your products on ShopSphere</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Account Info */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-200 border-b border-gray-700 pb-2">Account Details</h3>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name *</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Owner's full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-10"
                    required
                  />
                  <FiUser className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address *</label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Business email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10"
                    required
                  />
                  <FiMail className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Password *</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pl-10"
                    required
                  />
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Business Info */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-gray-200 border-b border-gray-700 pb-2">Store Details</h3>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Store Name *</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Public store name"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="input-field pl-10 border-purple-900/50 focus:border-purple-500"
                    required
                  />
                  <FiBriefcase className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Store Description</label>
                <div className="relative">
                  <textarea
                    placeholder="Briefly describe what you sell..."
                    value={storeDescription}
                    onChange={(e) => setStoreDescription(e.target.value)}
                    className="input-field pl-10 h-32 resize-none"
                  />
                  <FiFileText className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 mt-6"
          >
            {loading ? 'Submitting Application...' : 'Submit Vendor Application'}
            {!loading && <FiPlusCircle className="h-5 w-5" />}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-400">
          Already an approved vendor?{' '}
          <Link to="/vendor/login" className="text-purple-400 hover:text-purple-300 font-semibold hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VendorRegister;
