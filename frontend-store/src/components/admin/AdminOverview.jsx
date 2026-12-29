import React, { useMemo } from 'react';
import { FiPackage, FiShoppingBag, FiUsers, FiDollarSign } from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdminOverview = ({ orders, products, users }) => {
  const totalRevenue = orders?.reduce((acc, order) => acc + (order.isPaid ? order.totalPrice : 0), 0) || 0;
  const paidOrdersCount = orders?.filter(o => o.isPaid).length || 0;
  const avgOrderValue = paidOrdersCount > 0 ? totalRevenue / paidOrdersCount : 0;

  // Process data for charts
  const chartData = useMemo(() => {
    if (!orders) return { labels: [], datasets: [] };

    const revenueByDate = {};
    const sortedOrders = [...orders].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    sortedOrders.forEach(order => {
      if (order.isPaid) {
        const date = new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        revenueByDate[date] = (revenueByDate[date] || 0) + order.totalPrice;
      }
    });

    return {
      labels: Object.keys(revenueByDate),
      datasets: [
        {
          label: 'Revenue Tracker ($)',
          data: Object.values(revenueByDate),
          borderColor: '#2563eb', // blue-600
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#2563eb',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#2563eb',
        }
      ]
    };
  }, [orders]);

  const topProducts = useMemo(() => {
    if (!orders) return [];
    
    const productCounts = {};
    orders.forEach(order => {
      const itemsList = order.items || order.orderItems;
      if (order.isPaid && itemsList) {
        itemsList.forEach(item => {
          if (!productCounts[item.product]) {
            productCounts[item.product] = {
              name: item.name,
              image: item.image,
              qty: 0,
              revenue: 0
            };
          }
          productCounts[item.product].qty += item.qty;
          productCounts[item.product].revenue += item.qty * item.price;
        });
      }
    });
    
    return Object.values(productCounts)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#ffffff',
        titleColor: '#111827',
        bodyColor: '#4b5563',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: function(context) {
            return '$' + context.parsed.y.toFixed(2);
          }
        }
      }
    },
    scales: {
      x: { grid: { color: '#f3f4f6', drawBorder: false }, ticks: { color: '#6b7280' } },
      y: { grid: { color: '#f3f4f6', drawBorder: false }, ticks: { color: '#6b7280', callback: (value) => '$' + value } },
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-primary-50 rounded-xl text-primary-600">
            <FiDollarSign className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Total Revenue</p>
            <h3 className="text-2xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</h3>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-blue-50 rounded-xl text-blue-600">
            <FiShoppingBag className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Total Orders</p>
            <h3 className="text-2xl font-bold text-gray-900">{orders?.length || 0}</h3>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-green-50 rounded-xl text-green-600">
            <FiPackage className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Products</p>
            <h3 className="text-2xl font-bold text-gray-900">{products?.length || 0}</h3>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-purple-50 rounded-xl text-purple-600">
            <FiUsers className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 mb-1">Total Users</p>
            <h3 className="text-2xl font-bold text-gray-900">{users?.length || 0}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Revenue Analytics</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 h-80 w-full relative bg-gray-50 p-4 rounded-xl border border-gray-100">
            <Line data={chartData} options={chartOptions} />
          </div>

          <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Top Selling Products</h3>
            <div className="space-y-4">
              {topProducts.length === 0 ? (
                 <p className="text-gray-500">No sales data yet.</p>
              ) : (
                topProducts.map((prod, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-200 hover:border-primary-300 transition-colors shadow-sm">
                    <img src={prod.image} alt={prod.name} className="w-12 h-12 rounded-md object-cover bg-gray-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{prod.name}</p>
                      <p className="text-xs text-primary-600">{prod.qty} sold</p>
                    </div>
                    <div className="text-sm font-bold text-gray-900 flex-shrink-0">${prod.revenue.toFixed(2)}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
          <div className="bg-gray-50 p-6 rounded-xl flex justify-between items-center border border-gray-100 hover:bg-gray-100 transition-colors">
            <div>
               <p className="text-gray-500 text-sm mb-1 font-medium tracking-wide uppercase">Average Order Value</p>
               <h4 className="text-3xl font-black text-gray-900">${avgOrderValue.toFixed(2)}</h4>
            </div>
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <FiDollarSign className="w-8 h-8" />
            </div>
          </div>
          <div className="bg-gray-50 p-6 rounded-xl flex justify-between items-center border border-gray-100 hover:bg-gray-100 transition-colors">
            <div>
               <p className="text-gray-500 text-sm mb-1 font-medium tracking-wide uppercase">Total Customers</p>
               <h4 className="text-3xl font-black text-gray-900">{users?.filter(u => u.role === 'customer' || u.role === 'user').length || 0}</h4>
            </div>
            <div className="p-4 bg-pink-50 text-pink-600 rounded-2xl border border-pink-100">
              <FiUsers className="w-8 h-8" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminOverview;
