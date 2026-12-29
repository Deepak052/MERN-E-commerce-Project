import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheckCircle, FiPackage, FiHome, FiTruck } from 'react-icons/fi';
import confetti from 'canvas-confetti';
import api from '../services/api';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        // Fallback silently; order reference ID is still shown
      }
    };
    if (id) loadOrder();
  }, [id]);

  useEffect(() => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#8b5cf6', '#a78bfa', '#fb923c', '#ffffff'],
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#8b5cf6', '#a78bfa', '#fb923c', '#ffffff'],
      });
    }, 250);

    return () => clearInterval(interval);
  }, []);

  const estimatedDelivery = (() => {
    if (order?.estimatedDeliveryDate) return new Date(order.estimatedDeliveryDate);
    if (order?.createdAt) {
      const d = new Date(order.createdAt);
      d.setDate(d.getDate() + 5);
      return d;
    }
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d;
  })();

  const formattedDelivery = estimatedDelivery.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 page-enter">
      <div className="max-w-xl w-full text-center">
        <div className="bg-gray-900 rounded-3xl p-8 sm:p-12 border border-gray-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 via-primary-500 to-accent-400"></div>

          <div className="w-24 h-24 bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8 relative">
            <div className="absolute inset-0 bg-green-400/20 blur-xl rounded-full animate-pulse"></div>
            <FiCheckCircle className="w-12 h-12 text-green-400 relative z-10" />
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Order Placed Successfully!
          </h1>
          <p className="text-gray-400 text-lg mb-8 leading-relaxed">
            Thank you for shopping with ShopSphere. Your order has been confirmed and is being prepared.
          </p>

          <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50 mb-8 inline-block text-left w-full max-w-sm space-y-3">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Order Reference</p>
              <p className="font-mono text-primary-400 font-bold tracking-wider">
                {order?.orderNumber || id}
              </p>
            </div>
            <div className="border-t border-gray-700/60 pt-3 flex items-center gap-2 text-sm">
              <FiTruck className="text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs text-gray-500">Estimated Delivery</p>
                <p className="text-emerald-400 font-semibold">{formattedDelivery}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/" className="btn-secondary h-12 flex-1 max-w-[200px] mx-auto sm:mx-0">
              <FiHome /> Home
            </Link>
            <Link to="/my-orders" className="btn-primary h-12 flex-1 max-w-[200px] mx-auto sm:mx-0">
              <FiPackage /> View Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
