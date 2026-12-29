import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchWishlist, toggleWishlist } from '../redux/wishlistSlice';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { FiHeart, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleRemove = async (productId) => {
    try {
      await dispatch(toggleWishlist(productId)).unwrap();
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error('Failed to remove from wishlist');
    }
  };

  if (loading && items.length === 0) return <Loader fullPage />;

  // Filter out any strictly optimistic items that haven't hydrated properly
  // Since we fetch the whole array, the actual items will have a valid name.
  const populatedItems = items.filter(item => item.name || item.title);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 page-enter">
      <div className="flex items-center gap-3 mb-8 border-b border-gray-800 pb-4">
        <FiHeart className="w-8 h-8 text-red-500 fill-red-500/20" />
        <h1 className="text-3xl font-extrabold text-white">My Wishlist</h1>
        <span className="ml-auto bg-gray-800 text-gray-300 font-bold px-4 py-1.5 rounded-full text-sm">
          {populatedItems.length} Items
        </span>
      </div>

      {error && (
        <div className="mb-6 bg-red-900/20 text-red-400 p-4 rounded-xl border border-red-800">
          {error}
        </div>
      )}

      {populatedItems.length === 0 ? (
        <div className="text-center py-20 bg-gray-900 rounded-3xl border border-gray-800 shadow-xl">
          <div className="bg-gray-800 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiHeart className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Your wishlist is empty</h2>
          <p className="text-gray-400 mb-8 max-w-sm mx-auto">
            Save items you love to your wishlist. Review them anytime and easily move them to your cart.
          </p>
          <Link to="/" className="btn-primary inline-flex px-8 py-3">
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {populatedItems.map((product) => (
            <div key={product._id} className="relative group">
              <ProductCard product={product} />
              <button
                onClick={() => handleRemove(product._id)}
                className="absolute top-3 right-3 z-10 p-2.5 bg-gray-900/80 hover:bg-red-500 text-gray-300 hover:text-white rounded-full backdrop-blur shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-90 group-hover:scale-100"
                aria-label="Remove from wishlist"
                title="Remove from wishlist"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
