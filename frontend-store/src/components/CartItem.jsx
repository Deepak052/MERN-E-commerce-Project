import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi';
import { updateQuantity, removeFromCart } from '../redux/cartSlice';

const CartItem = ({ item }) => {
  const dispatch = useDispatch();

  const handleUpdateQty = (newQty) => {
    if (newQty > 0 && newQty <= item.stock) {
      dispatch(updateQuantity({ productId: item.productId, sku: item.sku, quantity: newQty }));
    }
  };

  const handleRemove = () => {
    dispatch(removeFromCart({ productId: item.productId, sku: item.sku }));
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-gray-900 border border-gray-800 rounded-2xl hover:border-gray-700 transition-colors">
      <Link to={`/product/${item.productId}`} className="w-24 h-24 shrink-0 bg-gray-800 rounded-xl overflow-hidden">
        <img
          src={item.image || 'https://via.placeholder.com/400'}
          alt={item.name}
          className="w-full h-full object-cover"
        />
      </Link>

      <div className="flex-1 text-center sm:text-left">
        <Link to={`/product/${item.productId}`} className="text-lg text-gray-100 font-semibold hover:text-primary-400 transition-colors line-clamp-1">
          {item.name}
        </Link>
        {item.sku && (
          <p className="text-xs text-gray-500 font-mono mt-0.5">
            SKU: {item.sku}
          </p>
        )}
        <p className="text-gray-400 text-sm mt-1 mb-2 sm:mb-0">
          Stock remaining: <span className="text-gray-300">{item.stock}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 sm:w-auto w-full">
        <div className="flex items-center bg-gray-800 rounded-lg p-1 border border-gray-700">
          <button
            onClick={() => handleUpdateQty(item.quantity - 1)}
            disabled={item.quantity <= 1}
            className="p-1 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            <FiMinus />
          </button>
          <span className="w-10 text-center text-sm font-medium text-white">
            {item.quantity}
          </span>
          <button
            onClick={() => handleUpdateQty(item.quantity + 1)}
            disabled={item.quantity >= item.stock}
            className="p-1 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            <FiPlus />
          </button>
        </div>

        <div className="text-lg font-bold text-white w-24 text-right">
          ₹{(item.price * item.quantity).toFixed(2)}
        </div>

        <button
          onClick={handleRemove}
          className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          aria-label="Remove item"
        >
          <FiTrash2 className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
