import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import CartItem from '../components/CartItem';

const Cart = () => {
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = subtotal > 1500 ? 0 : 99;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 page-enter">
        <div className="bg-gray-900 rounded-full p-8 mb-6 border border-gray-800 shadow-2xl shadow-primary-500/10">
          <FiShoppingBag className="h-20 w-20 text-gray-700" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-4">Your cart is empty</h2>
        <p className="text-gray-400 mb-8 max-w-md text-center">
          Looks like you haven't added anything to your cart yet. Discover our premium collection and find something you love.
        </p>
        <Link to="/" className="btn-primary w-fit px-8 py-4 text-lg">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 page-enter">
      <h1 className="text-3xl font-extrabold text-white mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <CartItem key={item.productId} item={item} />
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-900 rounded-3xl p-6 sm:p-8 border border-gray-800 sticky top-24 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal ({items.reduce((a, c) => a + c.quantity, 0)} items)</span>
                <span className="text-gray-100 font-medium">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Shipping</span>
                {shipping === 0 ? (
                  <span className="text-green-400 font-medium mb-1">Free</span>
                ) : (
                  <span className="text-gray-100 font-medium">₹{shipping.toFixed(2)}</span>
                )}
              </div>
              {shipping > 0 && (
                <p className="text-xs text-primary-400 mt-0 pt-0 text-right">
                  Add ₹{(1500 - subtotal).toFixed(2)} more to get free shipping!
                </p>
              )}
              <div className="flex justify-between text-gray-400">
                <span>Estimated GST (18%)</span>
                <span className="text-gray-100 font-medium">₹{tax.toFixed(2)}</span>
              </div>
            </div>

            <div className="border-t border-gray-800 pt-6 mb-8 flex justify-between items-center">
              <span className="text-lg font-bold text-white">Total</span>
              <span className="text-2xl font-black text-white">₹{total.toFixed(2)}</span>
            </div>

            <button
              onClick={() => navigate(user ? '/checkout' : '/login?redirect=/checkout')}
              className="w-full btn-primary h-14 text-lg"
            >
              Proceed to Checkout <FiArrowRight />
            </button>
            
            <div className="mt-6 text-center">
              <Link to="/" className="text-sm text-gray-500 hover:text-white transition-colors underline underline-offset-4">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
