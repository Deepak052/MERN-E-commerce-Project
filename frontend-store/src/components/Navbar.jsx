import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  FiShoppingCart, FiUser, FiLogOut, FiPackage,
  FiHeart, FiSearch, FiShield, FiTrendingUp, FiMapPin
} from 'react-icons/fi';
import { logout } from '../redux/authSlice';
import { clearCart } from '../redux/cartSlice';
import api from '../services/api';

const PARTNER_URL = (import.meta.env.VITE_PARTNER_URL || 'http://localhost:5174').replace(/\/+$/, '');

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search') || params.get('q') || '';
    if (location.pathname === '/search') {
      setSearchQuery(q);
    }
  }, [location.pathname, location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/search?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
  };

  // Failsafe: Clear state if token is missing
  useEffect(() => {
    if (user && !user.accessToken && !user.token) {
      dispatch(logout());
    }
  }, [user, dispatch]);

  // Handle clicking outside the dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout', user?.refreshToken ? { refreshToken: user.refreshToken } : {});
    } catch (e) {
      // Proceed with local logout even if server revocation fails
    }
    dispatch(logout());
    dispatch(clearCart());
    setIsDropdownOpen(false);
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">

          {/* Logo */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-2">
            <span className="text-2xl font-black tracking-tighter text-gray-900 uppercase">
              ShopSphere.
            </span>
          </Link>

          {/* Search Bar (Hidden on Mobile, expands on larger screens) */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <form onSubmit={handleSearch} className="relative w-full group">
              <button
                type="submit"
                aria-label="Search products"
                className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 group-focus-within:text-black hover:text-black transition-colors"
              >
                <FiSearch />
              </button>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, and categories..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-transparent text-sm text-gray-900 rounded-full focus:bg-white focus:border-black focus:ring-1 focus:ring-black transition-all outline-none"
              />
            </form>
          </div>

          {/* Right Navigation */}
          <div className="flex items-center gap-5 sm:gap-7">
            {/* Wishlist */}
            <Link to="/wishlist" className="relative text-gray-600 hover:text-black transition-colors">
              <FiHeart className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.5} />
              {user && (user.accessToken || user.token) && (
                <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white transform translate-x-1/2 -translate-y-1/4"></span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative text-gray-600 hover:text-black transition-colors">
              <FiShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-black text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth / User Profile */}
            <div className="h-6 w-px bg-gray-200 hidden sm:block"></div>

            {user && (user.accessToken || user.token) ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black focus:outline-none transition-colors"
                >
                  <div className="h-8 w-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                    <FiUser className="h-4 w-4" />
                  </div>
                  <span className="hidden sm:block max-w-[100px] truncate">{user?.name?.split(' ')[0] || 'User'}</span>
                </button>

                {/* User Dropdown */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-lg shadow-black/5 border border-gray-100 py-2 z-50 transform opacity-100 scale-100 transition-all duration-200">
                    <div className="px-4 py-3 border-b border-gray-50 mb-1 bg-gray-50/50">
                      <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'User'}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{user?.email || ''}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <FiUser className="text-gray-400" /> My Profile
                    </Link>

                    <Link
                      to="/address"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <FiMapPin className="text-gray-400" /> Saved Addresses
                    </Link>

                    <Link
                      to="/my-orders"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <FiPackage className="text-gray-400" /> My Orders
                    </Link>

                    {/* Role-based Links pointing to external apps */}
                    {user.role === 'vendor' && (
                      <a
                        href={`${PARTNER_URL}/console`}
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <FiTrendingUp className="text-gray-400" /> Vendor Dashboard
                      </a>
                    )}

                    {(user.role === 'admin' || user.role === 'superadmin') && (
                      <a
                        href={`${PARTNER_URL}/console`}
                        onClick={() => setIsDropdownOpen(false)}
                        className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <FiShield className="text-gray-400" /> Admin Dashboard
                      </a>
                    )}

                    <div className="h-px bg-gray-100 my-1"></div>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                    >
                      <FiLogOut className="text-red-500" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 sm:gap-4">
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-black transition-colors hidden sm:block">
                  Log in
                </Link>
                <Link to="/register" className="text-sm font-medium bg-black hover:bg-gray-800 text-white px-5 py-2 rounded-full transition-all">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;