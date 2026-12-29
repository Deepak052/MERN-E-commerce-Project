import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FiShoppingCart, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { addToCart } from '../redux/cartSlice';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent navigating to product details when clicking the cart button
    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return;
    }
    const primaryImg = product.images?.find(img => typeof img === 'object' && img.isPrimary) || product.images?.[0];
    const imageSrc = primaryImg ? (typeof primaryImg === 'string' ? primaryImg : primaryImg.url) : '';

    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        image: imageSrc,
        price: product.price,
        stock: product.stock,
        quantity: 1,
      })
    );
    toast.success('Added to cart');
  };

  const primaryImg = product.images?.find(img => typeof img === 'object' && img.isPrimary) || product.images?.[0];
  const imageSrc = primaryImg ? (typeof primaryImg === 'string' ? primaryImg : primaryImg.url) : '';

  return (
    <div className="group flex flex-col bg-slate-900 border border-slate-800/80 rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-300 h-full">
      <div className="relative aspect-square overflow-hidden bg-slate-950">
        <Link to={`/product/${product._id}`}>
          <img
            src={imageSrc ? imageSrc.replace('/upload/', '/upload/q_auto,f_auto,w_500/') : 'https://via.placeholder.com/400x400?text=No+Image'}
          alt={product.name || product.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        </Link>
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
            <span className="bg-red-600 text-white px-4 py-1.5 font-bold tracking-wider text-sm rounded-lg shadow-lg">
              OUT OF STOCK
            </span>
          </div>
        )}
      </div>

      <div className="p-5 pl-4 flex-1 flex flex-col justify-between pt-4">
        <div>
          <div className="text-xs text-primary-400 font-medium tracking-wide mb-1 uppercase">
            {product.category?.name || product.category}
          </div>
          <h3 className="text-gray-100 font-semibold mb-2 line-clamp-2 leading-snug group-hover:text-primary-300 transition-colors">
            {product.name || product.title}
          </h3>
          <div className="flex items-center gap-1 mb-3">
            <FiStar className={`h-4 w-4 ${(product.ratingsAverage || product.rating) > 0 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'}`} />
            <span className="text-sm text-gray-400 font-medium">
              {(product.ratingsAverage || product.rating) > 0 ? (product.ratingsAverage || product.rating).toFixed(1) : 'No reviews'} 
              {(product.ratingsCount || product.numReviews) > 0 && ` (${product.ratingsCount || product.numReviews})`}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-800/50">
          <span className="text-xl font-bold text-white">₹{product.price.toFixed(2)}</span>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="p-2.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-primary-600 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed group-hover:bg-primary-600/10 group-hover:text-primary-400"
            aria-label="Add to cart"
          >
            <FiShoppingCart className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
