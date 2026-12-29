import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { approveVendor, promoteToAdmin } from '../../redux/adminUsersSlice';
import toast from 'react-hot-toast';
import Loader from '../Loader';

const AdminUsers = ({ users, loading }) => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const [filter, setFilter] = useState('all');

  const handleApproveVendor = async (id) => {
    if (window.confirm('Are you sure you want to approve this vendor?')) {
      try {
        await dispatch(approveVendor(id)).unwrap();
        toast.success('Vendor approved successfully');
      } catch (err) {
        toast.error(err || 'Failed to approve vendor');
      }
    }
  };

  const handlePromoteAdmin = async (id) => {
    if (window.confirm('Are you sure you want to promote this user to Admin?')) {
      try {
        await dispatch(promoteToAdmin(id)).unwrap();
        toast.success('User promoted to Admin successfully');
      } catch (err) {
        toast.error(err || 'Failed to promote user');
      }
    }
  };

  const filteredUsers = users?.filter(user => {
    if (filter === 'all') return true;
    if (filter === 'pending_vendors') return user.role === 'vendor' && !user.isVendorApproved;
    if (filter === 'active_vendors') return user.role === 'vendor' && user.isVendorApproved;
    if (filter === 'admins') return user.role === 'admin' || user.role === 'superadmin';
    return true;
  });

  const getStatusBadge = (user) => {
    if (user.role === 'admin' || user.role === 'superadmin') {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Admin</span>;
    }
    if (user.role === 'vendor') {
      if (user.isVendorApproved) {
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Active Vendor</span>;
      } else {
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">Pending Vendor</span>;
      }
    }
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Customer</span>;
  };

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-200 inline-flex flex-wrap gap-1">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${filter === 'all' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          All Users
        </button>
        <button
          onClick={() => setFilter('pending_vendors')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition ${filter === 'pending_vendors' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Pending Vendors
          {users?.filter(u => u.role === 'vendor' && !u.isVendorApproved).length > 0 && (
            <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
              {users?.filter(u => u.role === 'vendor' && !u.isVendorApproved).length}
            </span>
          )}
        </button>
        <button
          onClick={() => setFilter('active_vendors')}
          className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${filter === 'active_vendors' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Active Vendors
        </button>
        <button
          onClick={() => setFilter('admins')}
          className={`px-4 py-2 text-sm font-semibold rounded-xl transition ${filter === 'admins' ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'}`}
        >
          Admins
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {loading ? <Loader /> : (
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-semibold tracking-wider">Name</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Email</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Joined</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers?.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{user.name}</div>
                      {user.storeName && <div className="text-xs text-gray-500 mt-0.5">Store: {user.storeName}</div>}
                    </td>
                    <td className="px-6 py-4"><a href={`mailto:${user.email}`} className="text-primary-600 hover:underline">{user.email}</a></td>
                    <td className="px-6 py-4">
                      {getStatusBadge(user)}
                    </td>
                    <td className="px-6 py-4 text-gray-500">{user.createdAt.substring(0, 10)}</td>
                    <td className="px-6 py-4 text-right">
                      {user.role === 'vendor' && !user.isVendorApproved && (
                        <button
                          onClick={() => handleApproveVendor(user._id)}
                          className="px-4 py-2 bg-green-50 text-green-700 font-medium rounded-lg hover:bg-green-100 transition border border-green-200 text-xs"
                        >
                          Approve Vendor
                        </button>
                      )}
                      {user.role === 'customer' && currentUser?.role === 'superadmin' && (
                        <button
                          onClick={() => handlePromoteAdmin(user._id)}
                          className="px-4 py-2 text-gray-600 font-medium rounded-lg hover:bg-gray-100 transition border border-gray-300 text-xs"
                        >
                          Make Admin
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {(!filteredUsers || filteredUsers.length === 0) && (
                  <tr>
                     <td colSpan="5" className="px-6 py-8 text-center text-gray-500 font-medium">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
