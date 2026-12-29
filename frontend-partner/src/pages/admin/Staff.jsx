import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { FiPlus, FiToggleRight, FiToggleLeft, FiCheckSquare, FiSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Staff = () => {
  const [loading, setLoading] = useState(false);
  const [staff, setStaff] = useState([]);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const { user } = useSelector((state) => state.auth);

  // Inputs: Add Staff
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('employee');
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  const availablePermissions = [
    { key: 'products:view', label: 'View Products' },
    { key: 'products:create', label: 'Create Products' },
    { key: 'products:update', label: 'Update Products' },
    { key: 'products:delete', label: 'Delete Products' },
    { key: 'categories:view', label: 'View Categories' },
    { key: 'categories:create', label: 'Create Categories' },
    { key: 'categories:update', label: 'Update Categories' },
    { key: 'categories:delete', label: 'Delete Categories' },
    { key: 'orders:view', label: 'View Orders' },
    { key: 'orders:update', label: 'Update Orders' },
    { key: 'orders:refund', label: 'Refund Orders' },
    { key: 'orders:cancel', label: 'Cancel Orders' },
    { key: 'coupons:view', label: 'View Coupons' },
    { key: 'coupons:create', label: 'Create Coupons' },
    { key: 'coupons:update', label: 'Update Coupons' },
    { key: 'coupons:delete', label: 'Delete Coupons' },
  ];

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin-users');
      const items = data.data || (Array.isArray(data) ? data : []);
      setStaff(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load staff list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'superadmin' || user?.role === 'admin') {
      fetchStaff();
    }
  }, [user?.role]);

  const handleTogglePermission = (key) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const endpoint = newStaffRole === 'admin' ? '/admin-users/admins' : '/admin-users/employees';
      await api.post(endpoint, {
        name: newStaffName,
        email: newStaffEmail,
        password: newStaffPassword,
        permissions: newStaffRole === 'employee' ? selectedPermissions : [],
      });
      toast.success(`${newStaffRole} successfully added.`);
      setShowStaffModal(false);
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPassword('');
      setNewStaffRole('employee');
      setSelectedPermissions([]);
      fetchStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add staff member');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStaffActive = async (id) => {
    try {
      await api.put(`/admin-users/${id}/toggle-active`);
      toast.success('Staff status updated.');
      fetchStaff();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-white">Staff Management</h1>
        <button
          onClick={() => setShowStaffModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all"
        >
          <FiPlus /> Add Staff
        </button>
      </div>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Name</th>
              <th className="p-5">Email</th>
              <th className="p-5">Role</th>
              <th className="p-5">Status</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {staff.map((s) => (
              <tr key={s._id} className="hover:bg-slate-800/20">
                <td className="p-5 font-bold text-white">{s.name}</td>
                <td className="p-5">{s.email}</td>
                <td className="p-5"><span className="uppercase text-xs font-bold text-indigo-400">{s.role}</span></td>
                <td className="p-5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${s.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                    {s.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="p-5 text-right">
                  <button onClick={() => handleToggleStaffActive(s._id)} className="text-slate-400 hover:text-white transition-all focus:outline-none">
                    {s.isActive ? <FiToggleRight className="h-6 w-6 text-emerald-500" /> : <FiToggleLeft className="h-6 w-6 text-red-500" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <h2 className="text-xl font-bold text-white mb-5">Add Staff Member</h2>
            <form onSubmit={handleCreateStaff} className="space-y-4">
              <input type="text" placeholder="Full Name" value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <input type="email" placeholder="Email Address" value={newStaffEmail} onChange={(e) => setNewStaffEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <input type="password" placeholder="Temporary Password" value={newStaffPassword} onChange={(e) => setNewStaffPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white focus:ring-1 focus:ring-indigo-500" required />
              <select value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none text-white font-semibold focus:ring-1 focus:ring-indigo-500" required>
                <option value="employee">Employee</option>
                {user?.role === 'superadmin' && <option value="admin">Admin</option>}
              </select>

              {/* Dynamic Permissions Selection for Employee Role */}
              {newStaffRole === 'employee' && (
                <div className="border border-slate-800 p-4 rounded-xl mt-4 bg-slate-950">
                  <h3 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Assign Permissions</h3>
                  <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1">
                    {availablePermissions.map((perm) => (
                      <button
                        type="button"
                        key={perm.key}
                        onClick={() => handleTogglePermission(perm.key)}
                        className="flex items-center gap-2 text-xs font-semibold hover:text-white text-slate-400 text-left transition-all focus:outline-none"
                      >
                        {selectedPermissions.includes(perm.key) ? (
                          <FiCheckSquare className="text-indigo-500 h-5.5 w-5.5" />
                        ) : (
                          <FiSquare className="text-slate-700 h-5.5 w-5.5" />
                        )}
                        {perm.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-3">
                <button type="button" onClick={() => setShowStaffModal(false)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-bold">Cancel</button>
                <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl font-bold">{loading ? 'Adding...' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;
