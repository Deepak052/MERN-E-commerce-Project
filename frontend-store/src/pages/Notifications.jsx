import { useState } from 'react';
import { FiBell, FiInfo, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Notifications = () => {
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Order Shipped', message: 'Your order SS-94857-HJKA has been dispatched from Mumbai warehouse.', date: '2 hours ago', read: false },
    { id: 2, title: 'Promo Active', message: 'Save 10% on your next purchase using code SUMMER10 at checkout.', date: '1 day ago', read: true }
  ]);

  const handleMarkAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleDelete = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
    toast.success('Notification removed');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 bg-white text-gray-900">
      <h1 className="text-3xl font-extrabold flex items-center gap-2 mb-8">
        <FiBell className="text-indigo-500" /> Notification Center
      </h1>

      {notifications.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl">
          <FiBell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-semibold">You have no active notifications.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`border rounded-2xl p-6 relative flex gap-4 transition-all ${
                n.read ? 'bg-white border-gray-200' : 'bg-indigo-50/20 border-indigo-100'
              }`}
            >
              <div className="shrink-0 bg-indigo-500/10 p-3 h-fit rounded-xl border border-indigo-500/20">
                <FiInfo className="h-5 w-5 text-indigo-500" />
              </div>
              <div className="flex-1 pr-8">
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className="font-bold text-gray-900">{n.title}</h3>
                  {!n.read && (
                    <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                  )}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{n.message}</p>
                <span className="text-xs text-gray-400 mt-2 block font-semibold">{n.date}</span>
              </div>
              <div className="absolute top-6 right-6 flex items-center gap-3">
                {!n.read && (
                  <button onClick={() => handleMarkAsRead(n.id)} className="text-xs text-indigo-600 hover:text-indigo-800 font-bold hover:underline">
                    Mark Read
                  </button>
                )}
                <button onClick={() => handleDelete(n.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
