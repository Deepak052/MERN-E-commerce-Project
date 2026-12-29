import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiLogOut, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { vendorLogin, vendorLogout, clearError } from '../redux/vendorAuthSlice';

const VendorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user && ['admin', 'employee', 'superadmin'].includes(user.role)) {
      navigate('/console', { replace: true });
    } else if (user) {
      toast.error(`Access denied. Role "${user.role}" is not authorized for this console.`);
      dispatch(vendorLogout());
    }
    
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [user, navigate, error, dispatch]);

  const submitHandler = (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password');
      return;
    }
    dispatch(vendorLogin({ email, password }));
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-slate-900">
      <div className="max-w-md w-full rounded-2xl bg-slate-800 p-8 sm:p-10 shadow-2xl border border-slate-700">
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="bg-indigo-500/20 p-4 rounded-2xl mb-4 inline-block">
             <FiBriefcase className="h-8 w-8 text-indigo-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-2">ShopSphere Partner</h1>
          <p className="text-slate-400 text-sm font-medium">Log in to manage your e-commerce operations</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3.5 pl-11 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
              />
              <FiMail className="absolute left-4 top-4 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3.5 pl-11 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
              />
              <FiLock className="absolute left-4 top-4 text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-indigo-500/20"
          >
            {loading ? 'Verifying credentials...' : 'Enter Console'}
            {!loading && <FiLogOut className="h-5 w-5" />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VendorLogin;
