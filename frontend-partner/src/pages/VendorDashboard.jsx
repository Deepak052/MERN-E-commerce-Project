import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FiBriefcase, FiShoppingBag, FiBox, FiSettings, FiPlus, FiLogOut } from 'react-icons/fi';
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
} from 'chart.js';
import { vendorLogout as logout } from '../redux/vendorAuthSlice';
import { useNavigate } from 'react-router-dom';

// Register ChartJS
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const VendorDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');

  // Mock Data for Chart
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: [1200, 1900, 3000, 5000, 4800, 6000],
        borderColor: '#4F46E5', // Indigo-600
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#f3f4f6', // gray-100
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/vendor/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-50 p-2.5 rounded-lg border border-indigo-100">
              <FiBriefcase className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-tight">Vendor Hub</h1>
              <p className="text-xs text-gray-500">{user?.storeName || 'My Store'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
              activeTab === 'overview'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <FiBox className="h-5 w-5" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
              activeTab === 'products'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <FiShoppingBag className="h-5 w-5" />
            My Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
              activeTab === 'orders'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <FiBox className="h-5 w-5" />
            Orders
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
              activeTab === 'settings'
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <FiSettings className="h-5 w-5" />
            Store Settings
          </button>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-700 rounded-xl transition-all"
          >
            <FiLogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 capitalize block md:hidden mb-4">{activeTab}</h2>
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 capitalize hidden md:block">{activeTab}</h2>
              <p className="text-gray-500 mt-1">Manage your store operations and analytics.</p>
            </div>
            {activeTab === 'products' && (
              <button className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-md shadow-gray-200">
                <FiPlus className="h-4 w-4" />
                Add Product
              </button>
            )}
          </div>
        </header>

        {/* Tab Content Rendering */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <p className="text-sm font-medium text-gray-500 mb-1">Total Sales</p>
                <p className="text-3xl font-bold text-gray-900">₹21,900.00</p>
                <div className="mt-4 flex items-center text-sm text-green-600">
                  <span className="bg-green-100 px-2 py-0.5 rounded-md font-medium">+12.5%</span>
                  <span className="ml-2 text-gray-400">from last month</span>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <p className="text-sm font-medium text-gray-500 mb-1">Active Products</p>
                <p className="text-3xl font-bold text-gray-900">42</p>
                <div className="mt-4 flex items-center text-sm text-gray-400">
                  <span>Across 5 categories</span>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <p className="text-sm font-medium text-gray-500 mb-1">Pending Orders</p>
                <p className="text-3xl font-bold text-indigo-600">8</p>
                <div className="mt-4 flex items-center text-sm text-gray-400">
                  <span>Requires fulfillment</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Revenue Growth</h3>
              <div className="h-72">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fade-in-up">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="p-4 font-semibold">Product Name</th>
                    <th className="p-4 font-semibold">Price</th>
                    <th className="p-4 font-semibold">Stock</th>
                    <th className="p-4 font-semibold">Feature Status</th>
                    <th className="p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {/* Mock Product Row */}
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-gray-100 rounded-lg flex-shrink-0"></div>
                        <div>
                          <p className="font-semibold text-gray-900">Premium Wireless Headphones</p>
                          <p className="text-xs text-gray-500">Audio</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-900 font-medium">₹299.99</td>
                    <td className="p-4 text-gray-600">45 in stock</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Approved
                      </span>
                    </td>
                    <td className="p-4">
                      <button className="text-indigo-600 hover:text-indigo-900 font-medium text-sm">Edit</button>
                    </td>
                  </tr>
                   {/* Mock Product Row 2 */}
                   <tr className="hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-gray-100 rounded-lg flex-shrink-0"></div>
                        <div>
                          <p className="font-semibold text-gray-900">Mechanical Keyboard</p>
                          <p className="text-xs text-gray-500">Accessories</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-900 font-medium">₹149.99</td>
                    <td className="p-4 text-gray-600">12 in stock</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    </td>
                    <td className="p-4">
                      <button className="text-indigo-600 hover:text-indigo-900 font-medium text-sm">Edit</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center animate-fade-in-up">
            <FiShoppingBag className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900">Order Management</h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto">
              Your recent orders will appear here once customers purchase your products.
            </p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 max-w-2xl animate-fade-in-up">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Store Profile</h3>
            <form className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Store Name</label>
                <input
                  type="text"
                  defaultValue={user?.storeName || 'My Awesome Store'}
                  className="w-full bg-gray-50 text-gray-900 rounded-xl px-4 py-2.5 border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Store Description</label>
                <textarea
                  rows="4"
                  defaultValue="We sell high quality tech accessories."
                  className="w-full bg-gray-50 text-gray-900 rounded-xl px-4 py-2.5 border border-gray-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all resize-none"
                />
              </div>
              <div className="pt-4 flex justify-end">
                <button type="button" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default VendorDashboard;
