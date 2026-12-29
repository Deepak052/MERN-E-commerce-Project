import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiLogOut } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { vendorLoginAction, clearError } from '../../redux/authSlice';

const VendorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, error } = useSelector((state) => state.auth);
  const redirect = location.state?.from?.pathname || '/vendor/dashboard';

  useEffect(() => {
    if (user && user.role === 'vendor') {
      navigate(redirect, { replace: true });
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [user, navigate, redirect, error, dispatch]);

  const submitHandler = (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    dispatch(vendorLoginAction({ email, password }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl shadow-xl shadow-purple-900/5 border border-gray-100 relative overflow-hidden">
        {/* Top accent line */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-500 to-indigo-600"></div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">Vendor Portal</h1>
          <p className="text-gray-500 text-sm">Sign in to manage your shop and products</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 text-gray-900 rounded-xl pl-10 pr-4 py-3 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all placeholder-gray-400"
                required
              />
              <FiMail className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-semibold text-gray-700">Password</label>
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 text-gray-900 rounded-xl pl-10 pr-4 py-3 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all placeholder-gray-400"
                required
              />
              <FiLock className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-md shadow-purple-600/20"
          >
            {loading ? 'Signing In...' : 'Sign In as Vendor'}
            {!loading && <FiLogOut className="h-5 w-5" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <p className="text-gray-600 text-sm">
            Want to start selling?{' '}
            <Link to="/vendor/register" className="text-purple-600 hover:text-purple-700 font-semibold hover:underline underline-offset-4 transition-all">
              Apply Now
            </Link>
          </p>
        </div>
        
        <div className="mt-4 text-center">
          <Link to="/login" className="text-xs text-gray-400 hover:text-gray-600 transition-colors font-medium">Return to Customer Login</Link>
        </div>
      </div>
    </div>
  );
};

export default VendorLogin;
