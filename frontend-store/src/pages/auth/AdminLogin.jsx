import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiLogOut, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { adminLoginAction, clearError } from '../../redux/authSlice';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, error } = useSelector((state) => state.auth);
  const redirect = location.state?.from?.pathname || '/admin/dashboard';

  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'superadmin')) {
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
    dispatch(adminLoginAction({ email, password }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter">
      <div className="max-w-md w-full card p-8 sm:p-10 shadow-2xl shadow-black/80 border-t-4 border-t-red-600 bg-gray-900 border border-gray-800">
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="bg-red-500/20 p-3 rounded-full mb-3">
            <FiShield className="h-8 w-8 text-red-500" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Staff Portal</h1>
          <p className="text-gray-400 text-sm">Restricted access for authorized personnel only</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Staff Email</label>
            <div className="relative">
              <input
                type="email"
                placeholder="Enter administrative email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-800 text-white rounded-lg pl-10 pr-4 py-3 border border-gray-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all placeholder-gray-500"
                required
              />
              <FiMail className="absolute left-3.5 top-3.5 text-gray-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-800 text-white rounded-lg pl-10 pr-4 py-3 border border-gray-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all placeholder-gray-500"
                required
              />
              <FiLock className="absolute left-3.5 top-3.5 text-gray-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Secure Login'}
            {!loading && <FiLogOut className="h-5 w-5" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wider">
            Unauthorized access is strictly prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
