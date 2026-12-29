import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiLogOut } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { login, clearError } from '../../redux/authSlice';

const PARTNER_URL = (import.meta.env.VITE_PARTNER_URL || 'http://localhost:5174').replace(/\/+$/, '');

const CustomerLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, error } = useSelector((state) => state.auth);
  const redirect =
    location.state?.from?.pathname ||
    new URLSearchParams(location.search).get('redirect') ||
    '/';

  useEffect(() => {
    if (user && user.role === 'customer') {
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
    dispatch(login({ email, password }));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter">
      <div className="max-w-md w-full card p-8 sm:p-10 shadow-2xl shadow-black/50 border-t-4 border-t-primary-500">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white mb-2">Welcome Back</h1>
          <p className="text-gray-400 text-sm">Sign in to your ShopSphere Customer Account</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-10"
                required
              />
              <FiMail className="absolute left-3.5 top-3.5 text-gray-500" />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-sm font-medium text-gray-300">Password</label>
              <Link to="/forgot-password" className="text-xs text-primary-400 hover:text-primary-300">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-10"
                required
              />
              <FiLock className="absolute left-3.5 top-3.5 text-gray-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary"
          >
            {loading ? 'Signing In...' : 'Sign In'}
            {!loading && <FiLogOut className="h-5 w-5" />}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center">
          <p className="text-gray-400 text-sm">
            Don't have an account?{' '}
            <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="text-primary-400 hover:text-primary-300 font-semibold hover:underline underline-offset-4 transition-all">
              Sign Up
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <a href={`${PARTNER_URL}/login`} className="text-xs text-gray-500 hover:text-gray-400 transition-colors">Partner / Admin Console</a>
        </div>
      </div>
    </div>
  );
};

export default CustomerLogin;
