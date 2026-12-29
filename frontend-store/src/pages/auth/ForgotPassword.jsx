import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiMail, FiLock, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    try {
      setLoading(true);
      await api.post('/auth/customer/forgot-password', { email });
      toast.success('Password reset OTP sent to your email.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      toast.error('Please enter the OTP and your new password');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      setLoading(true);
      await api.post('/auth/customer/reset-password', {
        email,
        otp,
        newPassword,
      });
      toast.success('Password successfully updated! Please login.');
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
        <Link to="/login" className="inline-flex items-center text-gray-400 hover:text-black mb-6 text-sm font-semibold">
          <FiArrowLeft className="mr-1.5" /> Back to Login
        </Link>
        <h1 className="text-3xl font-extrabold mb-2">Forgot Password</h1>
        <p className="text-gray-500 text-sm mb-8 leading-relaxed">
          {step === 1
            ? "Enter your registered email address and we'll send you a 6-digit verification OTP to reset your password."
            : `Enter the 6-digit OTP sent to ${email} along with your new password.`}
        </p>

        {step === 1 ? (
          <form onSubmit={handleRequestOtp} className="space-y-6">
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
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md"
            >
              {loading ? 'Sending OTP...' : 'Send Reset OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-5">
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
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                  required
                />
                <FiLock className="absolute left-4 top-4 text-gray-400" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm New Password</label>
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
              {loading ? 'Updating Password...' : 'Reset Password'}
            </button>
            <div className="flex items-center justify-center gap-3 text-xs">
              <button
                type="button"
                onClick={handleRequestOtp}
                disabled={loading}
                className="text-gray-600 hover:text-black font-semibold underline"
              >
                Resend OTP
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-gray-600 hover:text-black font-semibold underline"
              >
                Change Email
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
