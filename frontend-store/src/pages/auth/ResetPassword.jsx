import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FiMail, FiLock, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const ResetPassword = () => {
  const { token } = useParams();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(token && /^\d{6}$/.test(token) ? token : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    if (!email || !otp) {
      toast.error('Please enter your email and 6-digit OTP');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setLoading(true);
      await api.post('/auth/customer/reset-password', {
        email,
        otp,
        newPassword: password,
      });
      toast.success('Password successfully reset! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 bg-white text-gray-900">
      <div className="max-w-md w-full bg-gray-50 border border-gray-100 rounded-3xl p-8 sm:p-10 shadow-lg">
        <Link to="/forgot-password" className="inline-flex items-center text-gray-400 hover:text-black mb-6 text-sm font-semibold">
          <FiArrowLeft className="mr-1.5" /> Request New OTP
        </Link>
        <h1 className="text-3xl font-extrabold mb-2">Reset Password</h1>
        <p className="text-gray-500 text-sm mb-8 leading-relaxed">
          Enter your email, 6-digit OTP, and a new secure password for your ShopSphere account.
        </p>
        <form onSubmit={handleResetSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
              <FiMail className="absolute left-4 top-4 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">6-Digit OTP</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                className="w-full bg-white border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm tracking-widest font-bold focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
              <FiLock className="absolute left-4 top-4 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
              <FiLock className="absolute left-4 top-4 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
              <FiLock className="absolute left-4 top-4 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md"
          >
            {loading ? 'Updating Password...' : 'Save New Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
