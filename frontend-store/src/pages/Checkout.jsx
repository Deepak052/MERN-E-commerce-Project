import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMapPin, FiCreditCard, FiLock, FiPercent, FiTrash2, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { clearCart } from '../redux/cartSlice';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);

  // Form states
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    phone: user?.phone || '',
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const orderPlacedRef = useRef(false);
  const [saveToBook, setSaveToBook] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [storeConfig, setStoreConfig] = useState({
    taxPercentage: 18,
    shippingFlatFee: 99,
    currency: 'INR',
    razorpayConfigured: false,
  });

  // Pricing calculations synced with StoreSettings & backend orderController
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingPrice = subtotal > 1500 ? 0 : (storeConfig.shippingFlatFee ?? 99);
  const taxPrice = Math.round(((storeConfig.taxPercentage ?? 18) / 100) * subtotal);
  const rawTotalPrice = subtotal + shippingPrice + taxPrice;
  const totalPrice = Math.max(0, rawTotalPrice - discountAmount);

  useEffect(() => {
    if (items.length === 0 && !orderPlacedRef.current) {
      navigate('/cart', { replace: true });
    }
  }, [items, navigate]);

  const applySavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    setShippingAddress({
      fullName: addr.fullName || user?.name || '',
      line1: addr.line1 || '',
      line2: addr.line2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      country: addr.country || 'India',
      phone: addr.phone || user?.phone || '',
    });
  };

  useEffect(() => {
    const loadCheckoutData = async () => {
      try {
        const [addrRes, settingsRes] = await Promise.allSettled([
          api.get('/auth/addresses'),
          api.get('/store-settings'),
        ]);

        if (addrRes.status === 'fulfilled' && Array.isArray(addrRes.value.data)) {
          const list = addrRes.value.data;
          setSavedAddresses(list);
          const defaultAddr = list.find((a) => a.isDefault) || list[0];
          if (defaultAddr) {
            applySavedAddress(defaultAddr);
          }
        }

        if (settingsRes.status === 'fulfilled' && settingsRes.value.data) {
          const s = settingsRes.value.data;
          const isRzpConfigured = Boolean(s.razorpayConfigured ?? (s.razorpayKeyId && s.hasSecret));
          setStoreConfig({
            taxPercentage: s.taxPercentage ?? 18,
            shippingFlatFee: s.shippingFlatFee ?? 99,
            currency: s.currency || 'INR',
            razorpayConfigured: isRzpConfigured,
          });
          if (!isRzpConfigured) {
            setPaymentMethod('cod');
          }
        }
      } catch (err) {
        console.error('Failed to initialize checkout data:', err);
      }
    };
    loadCheckoutData();
  }, []);

  const handleInputChange = (e) => {
    setSelectedAddressId(null);
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
  };

  // Load Razorpay Widget Script once
  const loadRazorpayScript = () => {
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(true));
        existing.addEventListener('error', () => resolve(false));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Apply Coupon Handler
  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode) return;

    try {
      const { data } = await api.post('/cart/apply-coupon', {
        code: couponCode,
        cartTotal: subtotal,
        cartItems: items.map((item) => ({
          productId: item.productId,
          price: item.price,
          quantity: item.quantity,
        })),
      });

      setAppliedCoupon(data.code);
      setDiscountAmount(data.discountAmount);
      toast.success(`Coupon "${data.code}" applied! Discount: ₹${data.discountAmount}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
    toast.success('Coupon discount removed.');
  };

  // Payment & Checkout Handler
  const handleCheckout = async (e) => {
    e.preventDefault();

    if (
      !shippingAddress.fullName ||
      !shippingAddress.line1 ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode ||
      !shippingAddress.phone
    ) {
      toast.error('Please specify all shipping details.');
      return;
    }

    try {
      setSubmitting(true);

      // Save new address to MongoDB address book if checked
      if (saveToBook && !selectedAddressId) {
        const exists = savedAddresses.some(
          (a) =>
            a.line1?.toLowerCase() === shippingAddress.line1.trim().toLowerCase() &&
            a.city?.toLowerCase() === shippingAddress.city.trim().toLowerCase() &&
            a.pincode?.trim() === shippingAddress.pincode.trim()
        );
        if (!exists) {
          try {
            const { data: updatedList } = await api.post('/auth/addresses', {
              label: 'Home',
              fullName: shippingAddress.fullName,
              line1: shippingAddress.line1,
              line2: shippingAddress.line2,
              city: shippingAddress.city,
              state: shippingAddress.state,
              pincode: shippingAddress.pincode,
              country: shippingAddress.country,
              phone: shippingAddress.phone,
            });
            setSavedAddresses(updatedList);
          } catch (saveErr) {
            console.warn('Could not save address to book:', saveErr.message);
          }
        }
      }

      const orderData = {
        orderItems: items.map((item) => ({
          productId: item.productId,
          name: item.sku ? `${item.name} (${item.sku.split('-').pop()})` : item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity,
          sku: item.sku || '',
        })),
        shippingAddress,
        paymentMethod,
        couponCode: appliedCoupon || undefined,
      };

      const { data } = await api.post('/orders/checkout', orderData);

      if (paymentMethod === 'cod') {
        orderPlacedRef.current = true;
        toast.success('Order placed successfully (Cash on Delivery)!');
        dispatch(clearCart());
        navigate(`/order-success/${data.orderId}`, { replace: true });
        return;
      }

      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded || !window.Razorpay) {
        toast.error('Razorpay SDK failed to load. Please check your internet connection.');
        setSubmitting(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || storeConfig.currency,
        name: 'ShopSphere Checkout',
        description: `Order ${data.orderNumber || data.orderId}`,
        order_id: data.gatewayOrderId,
        handler: async (response) => {
          try {
            setSubmitting(true);
            await api.post('/orders/verify', {
              orderId: data.gatewayOrderId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });

            orderPlacedRef.current = true;
            toast.success('Payment verified successfully!');
            dispatch(clearCart());
            navigate(`/order-success/${data.orderId}`, { replace: true });
          } catch (verifyErr) {
            toast.error(verifyErr.response?.data?.message || 'Payment signature validation failed.');
          } finally {
            setSubmitting(false);
          }
        },
        prefill: {
          name: shippingAddress.fullName,
          contact: shippingAddress.phone,
          email: user?.email || '',
        },
        theme: {
          color: '#4F46E5',
        },
        modal: {
          ondismiss: () => {
            toast.error('Payment checkout cancelled.');
            setSubmitting(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (resp) => {
        toast.error(resp?.error?.description || 'Razorpay payment failed.');
        setSubmitting(false);
      });
      paymentObject.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to complete checkout. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 bg-white text-gray-900">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Secure Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left Column: Shipping & Payments */}
        <div className="space-y-8">
          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FiMapPin className="text-indigo-600" /> Shipping Details
              </h2>
              <Link to="/address" className="text-xs font-semibold text-indigo-600 hover:underline">
                Manage Addresses
              </Link>
            </div>

            {savedAddresses.length > 0 && (
              <div className="mb-6 bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Select from Saved Addresses
                </label>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddressId === addr._id;
                    return (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => {
                          applySavedAddress(addr);
                          toast.success(`${addr.label || 'Saved'} address selected`);
                        }}
                        className={`shrink-0 max-w-[220px] text-left p-3.5 rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500/30'
                            : 'bg-gray-50 hover:bg-gray-100 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase text-indigo-600">{addr.label || 'Home'}</span>
                          {addr.isDefault && <FiCheckCircle className="h-3.5 w-3.5 text-indigo-500" />}
                        </div>
                        <p className="text-xs font-bold text-gray-800 truncate">{addr.line1}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5 truncate">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                        {addr.phone && <p className="text-[10px] text-gray-400 font-medium mt-0.5">{addr.phone}</p>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  name="fullName"
                  value={shippingAddress.fullName}
                  onChange={handleInputChange}
                  placeholder="Full Name"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  name="line1"
                  value={shippingAddress.line1}
                  onChange={handleInputChange}
                  placeholder="Street Address (Line 1)"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  name="line2"
                  value={shippingAddress.line2}
                  onChange={handleInputChange}
                  placeholder="Apartment, suite, unit etc. (Line 2 - Optional)"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                />
              </div>
              <div>
                <input
                  type="text"
                  name="city"
                  value={shippingAddress.city}
                  onChange={handleInputChange}
                  placeholder="City"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  name="state"
                  value={shippingAddress.state}
                  onChange={handleInputChange}
                  placeholder="State / Region"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  name="pincode"
                  value={shippingAddress.pincode}
                  onChange={handleInputChange}
                  placeholder="Postal Code (6 digits)"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  name="country"
                  value={shippingAddress.country}
                  onChange={handleInputChange}
                  placeholder="Country"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="tel"
                  name="phone"
                  value={shippingAddress.phone}
                  onChange={handleInputChange}
                  placeholder="Phone Number"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 font-semibold"
                  required
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-2 mt-2 px-1">
                <input
                  type="checkbox"
                  id="saveToBook"
                  checked={saveToBook}
                  onChange={(e) => setSaveToBook(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="saveToBook" className="text-xs text-gray-500 font-semibold select-none cursor-pointer">
                  Save new address to my account
                </label>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FiCreditCard className="text-indigo-600" /> Payment Selection
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`py-4 rounded-xl border font-bold text-sm transition-all flex flex-col items-center gap-2 ${
                  paymentMethod === 'razorpay'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <FiCreditCard className="h-6 w-6" />
                Pay via Razorpay
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`py-4 rounded-xl border font-bold text-sm transition-all flex flex-col items-center gap-2 ${
                  paymentMethod === 'cod'
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-md ring-2 ring-indigo-500/20'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                <FiMapPin className="h-6 w-6" />
                Cash on Delivery
              </button>
            </div>
            {paymentMethod === 'razorpay' && !storeConfig.razorpayConfigured && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 mt-4">
                Online payment is temporarily unavailable. Please choose Cash on Delivery to complete your order.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary & Coupon */}
        <div className="space-y-8">
          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2 scrollbar-thin">
              {items.map((item) => (
                <div key={`${item.productId}-${item.sku}`} className="flex justify-between items-center gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover bg-white border border-gray-100" />
                    <div>
                      <p className="text-sm text-gray-800 font-bold line-clamp-1">{item.name}</p>
                      {item.sku && (
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">SKU: {item.sku}</p>
                      )}
                      <p className="text-xs text-gray-500 font-medium">Quantity: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-gray-900 whitespace-nowrap">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 py-6">
              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Discount Code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 placeholder-gray-400 uppercase font-semibold"
                    />
                    <FiPercent className="absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                  <button
                    type="submit"
                    className="bg-black hover:bg-gray-850 text-white font-bold px-5 rounded-xl text-sm transition-all"
                  >
                    Apply
                  </button>
                </form>
              ) : (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider block">Coupon Active</span>
                    <strong className="text-emerald-800 text-base font-bold">{appliedCoupon}</strong>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-red-600 hover:text-red-800 p-2 rounded-lg bg-white border border-gray-100 hover:bg-gray-55 transition-all"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 pt-6 space-y-3 text-sm font-semibold">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="text-gray-950">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span className="text-gray-950">{shippingPrice === 0 ? 'Free' : `₹${shippingPrice}`}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>GST ({storeConfig.taxPercentage ?? 18}%)</span>
                <span className="text-gray-950">₹{taxPrice.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Coupon Discount</span>
                  <span>- ₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-100 pt-4 mt-4 flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <span className="text-base font-bold text-gray-900">Total Amount</span>
                <span className="text-xl font-extrabold text-indigo-600">₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={submitting}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-lg transition-all shadow-lg shadow-indigo-500/10"
            >
              {submitting ? 'Initializing gateway...' : `Confirm & Pay ₹${totalPrice.toFixed(2)}`}
              {!submitting && <FiLock />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
