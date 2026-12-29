import { Link } from 'react-router-dom';
import { FiGithub, FiTwitter, FiInstagram } from 'react-icons/fi';

const PARTNER_URL = (import.meta.env.VITE_PARTNER_URL || 'http://localhost:5174').replace(/\/+$/, '');

const Footer = () => {
  return (
    <footer className="bg-gray-900 border-t border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              ShopSphere
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your premium destination for quality shopping. Experience seamless checkout, fast delivery, and exceptional customer service.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">Twitter</span>
                <FiTwitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">Instagram</span>
                <FiInstagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <span className="sr-only">GitHub</span>
                <FiGithub className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Portals</h4>
            <ul className="space-y-3 flex flex-col">
              <Link to="/login" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Customer Login</Link>
              <a href={`${PARTNER_URL}/login`} className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Partner / Admin Console</a>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Support</h4>
            <ul className="space-y-3 flex flex-col">
              <Link to="/faq" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">FAQ</Link>
              <Link to="/shipping" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Shipping Policy</Link>
              <Link to="/returns" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Returns</Link>
              <Link to="/contact" className="text-gray-400 hover:text-primary-400 transition-colors text-sm">Contact Us</Link>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Newsletter</h4>
            <p className="text-gray-400 text-sm mb-4">
              Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
            </p>
            <form className="mt-2 flex shadow-sm rounded-lg overflow-hidden">
              <input
                type="email"
                placeholder="Enter your email"
                className="w-full bg-gray-800 border-none text-gray-100 placeholder-gray-500 px-4 py-2 focus:ring-0 text-sm"
                required
              />
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 text-sm font-medium transition-colors"
              >
                Join
              </button>
            </form>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-800 text-center flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} ShopSphere. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm">
            <Link to="/privacy" className="text-gray-500 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="text-gray-500 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
