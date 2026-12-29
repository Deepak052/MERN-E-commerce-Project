import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../services/api';
import {
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiTruck,
  FiMapPin,
  FiMail,
  FiPhone,
  FiActivity,
  FiShield,
  FiTrendingUp,
  FiDollarSign,
  FiAlertCircle
} from 'react-icons/fi';

const Orders = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Modal & reason states
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showShipForm, setShowShipForm] = useState(false);
  const [trackingNote, setTrackingNote] = useState('');

  // Dynamically resolve employee permissions
  const hasUpdatePermission =
    user?.role === 'superadmin' ||
    user?.role === 'admin' ||
    (user?.role === 'employee' && user?.permissions?.includes('orders:update'));

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/orders');
      const items = data.data || data.orders || (Array.isArray(data) ? data : []);
      setOrders(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, status, note = '') => {
    try {
      setLoading(true);
      const { data } = await api.put(`/orders/${orderId}/status`, { status, note });
      toast.success(`Order successfully updated to "${status}"`);

      // Update local state listing
      setOrders(orders.map(o => o._id === orderId ? data : o));

      // Update selected order modal data
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data);
      }

      // Reset flow modifiers
      setShowRejectForm(false);
      setRejectionReason('');
      setShowShipForm(false);
      setTrackingNote('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setLoading(false);
    }
  };

  // Status badge styling helper
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'placed':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'confirmed':
        return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'shipped':
        return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'delivered':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'cancelled':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Incoming Orders</h1>
          <p className="text-sm text-slate-400 mt-1">Review checkout requests, track shipping stages, and approve orders.</p>
        </div>
        <button
          onClick={fetchOrders}
          className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-sm border border-slate-700 transition-all"
        >
          Refresh Data
        </button>
      </div>

      {/* Orders Table view */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
                <th className="p-5">Order ID</th>
                <th className="p-5">Customer</th>
                <th className="p-5">Contact Phone</th>
                <th className="p-5">Payment Status</th>
                <th className="p-5">Order Status</th>
                <th className="p-5">Total Value</th>
                <th className="p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-10 text-center text-slate-500 italic">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-800/20 transition-colors">
                    <td className="p-5 font-mono text-xs text-indigo-400">{o.orderNumber || o._id}</td>
                    <td className="p-5">
                      <div className="font-bold text-white">{o.shippingAddress?.fullName || o.user?.name || 'Customer'}</div>
                      <div className="text-xs text-slate-500 font-medium">{o.user?.email || 'N/A'}</div>
                    </td>
                    <td className="p-5 font-mono text-xs text-slate-300">
                      {o.shippingAddress?.phone || 'N/A'}
                    </td>
                    <td className="p-5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${o.paymentStatus === 'paid'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : o.paymentStatus === 'refunded'
                            ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="p-5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${getStatusBadgeClass(o.orderStatus)}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="p-5 font-bold text-slate-200">₹{(o.total || 0).toFixed(2)}</td>
                    <td className="p-5 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(o);
                          setShowDetailsModal(true);
                        }}
                        className="bg-slate-850 hover:bg-slate-800 border border-slate-700 text-white font-bold p-2.5 rounded-xl transition-all flex items-center gap-1.5 ml-auto text-xs"
                      >
                        <FiEye className="h-4 w-4" /> Manage Order
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Actions Modal */}
      {showDetailsModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 text-slate-100">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  Order Details: <span className="font-mono text-indigo-400">{selectedOrder.orderNumber || selectedOrder._id}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
                {selectedOrder.orderStatus !== 'cancelled' && (
                  <p className="text-xs text-emerald-400 font-semibold mt-1 flex items-center gap-1.5">
                    <FiTruck className="h-3.5 w-3.5" />
                    {selectedOrder.orderStatus === 'delivered' ? 'Delivered:' : 'Estimated Delivery:'}{' '}
                    {new Date(
                      selectedOrder.estimatedDeliveryDate ||
                        new Date(selectedOrder.createdAt).getTime() + 5 * 24 * 60 * 60 * 1000
                    ).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedOrder(null);
                  setShowRejectForm(false);
                  setShowShipForm(false);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-all font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer and Shipping Details */}
              <div className="space-y-4">
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <FiMail className="text-indigo-400" /> Customer Information
                  </h3>
                  <p className="text-sm font-bold text-white">{selectedOrder.user?.name || 'Customer'}</p>
                  <p className="text-xs text-slate-400">{selectedOrder.user?.email || 'N/A'}</p>
                </div>

                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <FiMapPin className="text-indigo-400" /> Shipping Destination
                  </h3>
                  <div className="text-sm space-y-1">
                    <p className="font-bold text-white">{selectedOrder.shippingAddress?.fullName}</p>
                    <p className="text-slate-300">{selectedOrder.shippingAddress?.line1}</p>
                    {selectedOrder.shippingAddress?.line2 && (
                      <p className="text-slate-400 text-xs">{selectedOrder.shippingAddress.line2}</p>
                    )}
                    <p className="text-slate-300">
                      {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
                    </p>
                    <p className="text-slate-500 text-xs font-semibold">{selectedOrder.shippingAddress?.country || 'India'}</p>
                    <p className="text-xs text-indigo-400 mt-2 font-mono flex items-center gap-1">
                      <FiPhone className="h-3 w-3" /> {selectedOrder.shippingAddress?.phone || 'No phone'}
                    </p>
                  </div>
                </div>

                {/* Status Tracking History */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <FiActivity className="text-indigo-400" /> Tracking History
                  </h3>
                  <div className="space-y-4 pl-3 border-l border-slate-800 ml-1.5">
                    {(selectedOrder.statusHistory || []).map((history, idx) => (
                      <div key={idx} className="relative pl-4">
                        <div className="absolute left-[-16.5px] top-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-4 ring-slate-950" />
                        <div>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase inline-block mb-1 ${getStatusBadgeClass(history.status)}`}>
                            {history.status}
                          </span>
                          {history.note && (
                            <p className="text-xs text-slate-300 italic">"{history.note}"</p>
                          )}
                          <span className="text-[10px] text-slate-500 block mt-0.5">
                            {new Date(history.changedAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Items & Calculations */}
              <div className="space-y-4">
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 max-h-[320px] overflow-y-auto scrollbar-thin">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order Items</h3>
                  {(selectedOrder.items || selectedOrder.orderItems || []).map((item) => (
                    <div key={item.product?._id || item.product || item.productId} className="flex gap-3 pb-3 border-b border-slate-855 last:border-0 last:pb-0">
                      <img src={item.image || (item.product && typeof item.product === 'object' && item.product.images?.[0]) || 'https://via.placeholder.com/150'} alt={item.name} className="w-14 h-14 object-cover rounded-xl bg-slate-900 border border-slate-800" />
                      <div className="flex-1">
                        <p className="text-xs font-bold text-white line-clamp-1">{item.name}</p>
                        {item.sku && (
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5">SKU: {item.sku}</p>
                        )}
                        <p className="text-[11px] text-slate-400 mt-1">Qty: {item.quantity} × ₹{item.price}</p>
                      </div>
                      <div className="text-right font-bold text-white text-xs">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Calculations Summary */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2 text-xs font-semibold">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-white">₹{(selectedOrder.subtotal || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Shipping</span>
                    <span className="text-white">₹{(selectedOrder.shippingFee || 0).toFixed(2)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Coupon Discount</span>
                      <span>- ₹{selectedOrder.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-slate-800 pt-3 mt-2 flex justify-between items-center text-sm font-bold">
                    <span className="text-white">Total Captured</span>
                    <span className="text-indigo-400 text-base">₹{(selectedOrder.total || 0).toFixed(2)}</span>
                  </div>
                </div>

                {/* Operational Actions */}
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Administrative Actions</h3>

                  {!hasUpdatePermission ? (
                    <div className="flex items-center gap-2 bg-red-950/20 border border-red-900/30 p-3 rounded-xl text-xs text-red-400">
                      <FiShield className="h-4 w-4 shrink-0" />
                      <span>🔐 Access restricted: Order status update permissions are required to perform actions.</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* 1. placed -> confirmed or cancelled */}
                      {selectedOrder.orderStatus === 'placed' && !showRejectForm && (
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => handleUpdateStatus(selectedOrder._id, 'confirmed', 'Order approved by administrative console.')}
                            disabled={loading}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 transition-all"
                          >
                            <FiCheckCircle /> Accept Order
                          </button>
                          <button
                            onClick={() => setShowRejectForm(true)}
                            disabled={loading}
                            className="bg-red-650 hover:bg-red-600 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 transition-all"
                          >
                            <FiXCircle /> Reject Order
                          </button>
                        </div>
                      )}

                      {/* Rejection Prompt Form */}
                      {showRejectForm && (
                        <div className="space-y-2.5 bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                          <label className="block text-[11px] font-bold text-red-400 uppercase">Reason for Rejection</label>
                          <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Specify why order is rejected (e.g. Out of stock, Delivery area unserviceable)"
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-red-500 text-white placeholder-slate-700"
                            rows="2"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                if (!rejectionReason.trim()) {
                                  toast.error('Rejection reason is required');
                                  return;
                                }
                                handleUpdateStatus(selectedOrder._id, 'cancelled', rejectionReason);
                              }}
                              className="bg-red-600 hover:bg-red-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              onClick={() => {
                                setShowRejectForm(false);
                                setRejectionReason('');
                              }}
                              className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold px-3 py-1.5 rounded-lg text-xs transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 2. confirmed -> shipped */}
                      {selectedOrder.orderStatus === 'confirmed' && !showShipForm && (
                        <button
                          onClick={() => setShowShipForm(true)}
                          disabled={loading}
                          className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <FiTruck /> Ship Order
                        </button>
                      )}

                      {/* Shipment Tracking Code Form */}
                      {showShipForm && (
                        <div className="space-y-2.5 bg-slate-900 border border-slate-800 p-3.5 rounded-xl">
                          <label className="block text-[11px] font-bold text-indigo-400 uppercase">Courier tracking details (Optional)</label>
                          <input
                            type="text"
                            value={trackingNote}
                            onChange={(e) => setTrackingNote(e.target.value)}
                            placeholder="Courier Name & Tracking Code ID"
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 text-white placeholder-slate-700"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const noteText = trackingNote.trim() ? `Shipped: ${trackingNote}` : 'Order dispatched to delivery courier.';
                                handleUpdateStatus(selectedOrder._id, 'shipped', noteText);
                              }}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all"
                            >
                              Confirm Shipment
                            </button>
                            <button
                              onClick={() => {
                                setShowShipForm(false);
                                setTrackingNote('');
                              }}
                              className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold px-3 py-1.5 rounded-lg text-xs transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 3. shipped -> delivered */}
                      {selectedOrder.orderStatus === 'shipped' && (
                        <button
                          onClick={() => handleUpdateStatus(selectedOrder._id, 'delivered', 'Order successfully delivered to customer.')}
                          disabled={loading}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <FiCheckCircle /> Deliver Order
                        </button>
                      )}

                      {/* 4. delivered / cancelled */}
                      {(selectedOrder.orderStatus === 'delivered' || selectedOrder.orderStatus === 'cancelled') && (
                        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/80 p-3.5 rounded-xl text-xs text-slate-400 font-semibold justify-center">
                          <FiAlertCircle className="h-4 w-4" />
                          <span>This order is in a final state and cannot be modified further.</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
