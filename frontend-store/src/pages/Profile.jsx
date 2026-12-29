import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiUser, FiMail, FiPhone, FiUnlock, FiMapPin, FiPackage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { updateUser } from '../redux/authSlice';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/auth/profile');
        setName(data.name || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
        dispatch(
          updateUser({
            name: data.name,
            email: data.email,
            phone: data.phone || '',
            role: data.role,
          })
        );
      } catch (err) {
        // Keep cached Redux user data if fetch fails
      }
    };
    loadProfile();
  }, [dispatch]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    if (password && password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    if (password && password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      const payload = { name: name.trim(), phone: phone.trim() };
      if (password) payload.password = password;
      const { data } = await api.put('/auth/profile', payload);
      dispatch(updateUser(data));
      toast.success('Profile details updated successfully');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 bg-white text-gray-900">
      <div className="bg-gray-50 border border-gray-100 rounded-3xl p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-center mb-8">Your Profile</h1>
        <form onSubmit={handleUpdateProfile} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
            <div className="relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
                required
              />
              <FiUser className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                disabled
                className="w-full bg-gray-100 border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm text-gray-400 cursor-not-allowed focus:outline-none"
              />
              <FiMail className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
            <div className="relative">
              <input
                type="tel"
                placeholder="+91-XXXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              />
              <FiPhone className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="Leave blank to keep current password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              />
              <FiUnlock className="absolute left-3.5 top-3.5 text-gray-400" />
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
                className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              />
              <FiUnlock className="absolute left-3.5 top-3.5 text-gray-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white hover:bg-gray-800 disabled:opacity-50 font-bold py-3.5 rounded-xl transition-all shadow-md"
          >
            {loading ? 'Saving Changes...' : 'Save Profile Details'}
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3 mt-6 pt-6 border-t border-gray-200">
          <Link
            to="/address"
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-black text-gray-800 font-semibold text-sm py-3 rounded-xl transition-all"
          >
            <FiMapPin /> Saved Addresses
          </Link>
          <Link
            to="/my-orders"
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 hover:border-black text-gray-800 font-semibold text-sm py-3 rounded-xl transition-all"
          >
            <FiPackage /> My Orders
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Profile;
