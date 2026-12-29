import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../redux/orderSlice';
import Loader from '../components/Loader';
import { FiPackage, FiShoppingBag, FiInfo, FiTruck } from 'react-icons/fi';

const getEstimatedDelivery = (order) => {
  if (order.estimatedDeliveryDate) {
    return new Date(order.estimatedDeliveryDate);
  }
  const fallback = new Date(order.createdAt);
  fallback.setDate(fallback.getDate() + 5);
  return fallback;
};

const formatDeliveryDate = (date) =>
  date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

const MyOrders = () => {
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector((state) => state.orders);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const filteredOrders = (orders || []).filter((order) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'placed') return order.orderStatus === 'placed' || order.orderStatus === 'confirmed';
    if (activeTab === 'shipped') return order.orderStatus === 'shipped';
    if (activeTab === 'delivered') return order.orderStatus === 'delivered';
    if (activeTab === 'cancelled') return order.orderStatus === 'cancelled';
    return true;
  });

  if (loading) return <Loader fullPage />;

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-red-900/20 text-red-400 p-6 rounded-2xl border border-red-800 text-center">
          <FiInfo className="w-8 h-8 mx-auto mb-2" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 page-enter">
      <div className="flex items-center gap-3 mb-8">
        <FiPackage className="w-8 h-8 text-primary-500" />
        <h1 className="text-3xl font-extrabold text-white">My Orders</h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 border-b border-gray-800 scrollbar-none">
        {[
          { key: 'all', label: 'All Orders' },
          { key: 'placed', label: 'Placed & Confirmed' },
          { key: 'shipped', label: 'In Transit' },
          { key: 'delivered', label: 'Delivered' },
          { key: 'cancelled', label: 'Cancelled / Failed' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all border shrink-0 ${
              activeTab === tab.key
                ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/20'
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white hover:border-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 bg-gray-900 rounded-3xl border border-gray-800 shadow-xl">
          <div className="bg-gray-800 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShoppingBag className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">No orders found</h2>
          <p className="text-gray-400 mb-8 max-w-sm mx-auto">
            {activeTab === 'all'
              ? "You haven't placed any orders yet. Start exploring our collection!"
              : `You have no orders currently in "${activeTab}" status.`}
          </p>
          {activeTab === 'all' && (
            <Link to="/" className="btn-primary inline-flex px-8 py-3">
              Browse Products
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredOrders.map((order) => (
            <div key={order._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-lg hover:border-gray-700 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4 mb-4">
                <div>
                  <p className="text-xs text-primary-400 font-mono tracking-wider uppercase mb-1">
                    Order: {order.orderNumber || order._id}
                  </p>
                  <p className="text-gray-400 text-sm">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                  </p>
                  {order.orderStatus !== 'cancelled' && (
                    <p className="text-emerald-400 text-xs font-semibold mt-1.5 flex items-center gap-1.5">
                      <FiTruck className="w-3.5 h-3.5" />
                      {order.orderStatus === 'delivered'
                        ? `Delivered on ${formatDeliveryDate(getEstimatedDelivery(order))}`
                        : `Estimated Delivery: ${formatDeliveryDate(getEstimatedDelivery(order))}`}
                    </p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {(() => {
                    const status = order.paymentStatus || (order.isPaid ? 'paid' : 'pending');
                    if (status === 'paid') {
                      return <span className="badge badge-success text-sm py-1.5 px-4">Paid</span>;
                    }
                    if (status === 'refunded') {
                      return <span className="badge badge-info text-sm py-1.5 px-4">Refunded</span>;
                    }
                    if (status === 'failed') {
                      return <span className="badge badge-danger text-sm py-1.5 px-4">Payment Failed</span>;
                    }
                    return (
                      <span className="badge badge-warning text-sm py-1.5 px-4">
                        {order.paymentMethod === 'cod' ? 'COD • Pending' : 'Unpaid'}
                      </span>
                    );
                  })()}
                  <span className="badge badge-info text-sm py-1.5 px-4 capitalize">
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  {(order.items || order.orderItems || []).map((item, idx) => (
                    <div key={`${item.product?._id || item.product || item.productId}-${item.sku || idx}`} className="flex items-center gap-4 bg-gray-800/30 p-3 rounded-xl border border-gray-800/50">
                      <img src={item.image || (item.product && typeof item.product === 'object' && item.product.images?.[0]) || 'https://via.placeholder.com/150'} alt={item.name} className="w-16 h-16 object-cover rounded-lg bg-gray-800" />
                      <div className="flex-1">
                        <Link to={`/product/${item.product?._id || item.product || item.productId}`} className="text-white hover:text-primary-400 font-medium line-clamp-1 transition-colors">
                          {item.name}
                        </Link>
                        {item.sku && (
                          <p className="text-[10px] text-gray-500 font-mono mt-0.5">SKU: {item.sku}</p>
                        )}
                        <p className="text-sm text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="w-full md:w-80 bg-gray-800/50 rounded-xl p-5 border border-gray-700 h-fit space-y-4">
                  <div>
                    <h3 className="text-white font-semibold mb-3 border-b border-gray-700 pb-2">Order Summary</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-gray-400">
                        <span>Items Price</span>
                        <span className="text-white">₹{(order.subtotal || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Shipping</span>
                        <span className="text-white">
                          {order.shippingFee === 0 ? 'Free' : `₹${order.shippingFee}`}
                        </span>
                      </div>
                      {(() => {
                        const tax = Math.round((order.total || 0) - (order.subtotal || 0) - (order.shippingFee || 0) + (order.discount || 0));
                        return tax > 0 ? (
                          <div className="flex justify-between text-gray-400">
                            <span>Tax (GST)</span>
                            <span className="text-white">₹{tax.toFixed(2)}</span>
                          </div>
                        ) : null;
                      })()}
                      {order.discount > 0 && (
                        <div className="flex justify-between text-emerald-400">
                          <span>Discount</span>
                          <span>- ₹{order.discount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-white text-lg border-t border-gray-700 pt-3 mt-3">
                        <span>Total</span>
                        <span className="text-primary-400">₹{(order.total || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Collapsible Order Status Tracking Timeline */}
                  <details className="mt-4 bg-gray-900 border border-gray-850 rounded-xl p-3" open>
                    <summary className="text-xs font-bold text-primary-400 cursor-pointer select-none outline-none hover:underline">
                      Track Status History
                    </summary>
                    <div className="mt-3 space-y-4 pl-3 border-l border-gray-800 ml-1">
                      {(order.statusHistory || []).map((history, idx) => (
                        <div key={idx} className="relative pl-3">
                          <div className="absolute left-[-16.5px] top-1.5 w-1.5 h-1.5 rounded-full bg-primary-500 ring-4 ring-gray-900" />
                          <div>
                            <p className="text-xs font-bold text-white capitalize">{history.status}</p>
                            {history.note && (
                              <p className="text-[10px] text-gray-400 mt-0.5">{history.note}</p>
                            )}
                            <span className="text-[9px] text-gray-500 block mt-0.5">
                              {new Date(history.changedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
