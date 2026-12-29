import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMail, FiLock, FiUser, FiUserPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { customerRegister, clearError } from '../../redux/authSlice';
import api from '../../services/api';

const PARTNER_URL = (import.meta.env.VITE_PARTNER_URL || 'http://localhost:5174').replace(/\/+$/, '');

const CustomerRegister = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [otpLoading, setOtpLoading] = useState(false);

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
      navigate(redirect);
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [user, navigate, redirect, error, dispatch]);

  const sendSignupOtp = async () => {
    try {
      setOtpLoading(true);
      await api.post('/auth/send-otp', { identifier: email, purpose: 'signup' });
      toast.success('Verification OTP sent to your email!');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const submitHandler = (e) => {
    e.preventDefault();
    if (step === 1) {
      if (password !== confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      sendSignupOtp();
    } else {
      if (!otp) {
        toast.error('Please enter the OTP verification code');
        return;
      }
      dispatch(customerRegister({ name, email, password, otp }));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter my-8">
      <div className="max-w-md w-full card p-8 sm:p-10 shadow-2xl shadow-black/50 border-t-4 border-t-primary-500">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white mb-2">Create Account</h1>
          <p className="text-gray-400 text-sm">Join ShopSphere as a Customer</p>
        </div>

        <form onSubmit={submitHandler} className="space-y-5">
          {step === 1 ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-10"
                    required
                  />
                  <FiUser className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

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
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Password</label>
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

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field pl-10"
                    required
                  />
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <button
                type="submit"
                disabled={otpLoading}
                className="w-full btn-primary mt-6"
              >
                {otpLoading ? 'Sending Verification OTP...' : 'Send Verification OTP'}
                {!otpLoading && <FiUserPlus className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <>
              <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700 text-center mb-4">
                <p className="text-xs text-slate-350">We have sent a verification code to <span className="font-bold text-white">{email}</span>. Please enter it below to verify your account.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Verification Code (OTP)</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="input-field pl-10 tracking-widest text-center text-lg font-bold"
                    maxLength={6}
                    required
                  />
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-500" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary mt-6"
              >
                {loading ? 'Verifying & Creating Account...' : 'Verify & Sign Up'}
                {!loading && <FiUserPlus className="h-5 w-5" />}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={sendSignupOtp}
                  disabled={otpLoading}
                  className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline font-semibold"
                >
                  {otpLoading ? 'Resending...' : 'Resend Verification Code'}
                </button>
                <span className="text-slate-600 mx-2">|</span>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-slate-400 hover:text-slate-300 hover:underline font-semibold"
                >
                  Change Email
                </button>
              </div>
            </>
          )}
        </form>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center">
          <p className="text-gray-400 text-sm">
            Already have an account?{' '}
            <Link to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'} className="text-primary-400 hover:text-primary-300 font-semibold hover:underline underline-offset-4 transition-all">
              Sign In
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

export default CustomerRegister;
