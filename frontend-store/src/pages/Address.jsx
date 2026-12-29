import { useState, useEffect } from 'react';
import { FiMapPin, FiPhone, FiHome, FiEdit2, FiTrash2, FiCheckCircle, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  phone: '',
  isDefault: false,
};

const Address = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/addresses');
      setSavedAddresses(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load saved addresses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.line1 || !form.city || !form.state || !form.pincode) {
      toast.error('Street address, city, state, and pincode are required');
      return;
    }

    try {
      setSaving(true);
      if (editingId) {
        const { data } = await api.put(`/auth/addresses/${editingId}`, form);
        setSavedAddresses(Array.isArray(data) ? data : []);
        toast.success('Address updated successfully');
      } else {
        const { data } = await api.post('/auth/addresses', form);
        setSavedAddresses(Array.isArray(data) ? data : []);
        toast.success('Address saved to your account');
      }
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      line1: addr.line1 || '',
      line2: addr.line2 || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || '',
      country: addr.country || 'India',
      phone: addr.phone || '',
      isDefault: Boolean(addr.isDefault),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetDefault = async (addressId) => {
    try {
      const { data } = await api.put(`/auth/addresses/${addressId}`, { isDefault: true });
      setSavedAddresses(Array.isArray(data) ? data : []);
      toast.success('Default address updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to set default address');
    }
  };

  const handleDelete = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      setSavedAddresses(Array.isArray(data) ? data : []);
      if (editingId === addressId) resetForm();
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete address');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 bg-white text-gray-900 grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Add / Edit Address Form */}
      <div className="bg-gray-50 border border-gray-100 rounded-3xl p-8 shadow-sm h-fit">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold flex items-center gap-2">
            <FiMapPin className="text-indigo-600" />
            {editingId ? 'Edit Address' : 'New Address'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1"
            >
              <FiX /> Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Label</label>
              <select
                name="label"
                value={form.label}
                onChange={handleChange}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              >
                <option value="Home">Home</option>
                <option value="Office">Office</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Full Name</label>
              <input
                type="text"
                name="fullName"
                placeholder="Recipient name"
                value={form.fullName}
                onChange={handleChange}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              />
            </div>
          </div>

          <input
            type="text"
            name="line1"
            placeholder="Street Address / House No. *"
            value={form.line1}
            onChange={handleChange}
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
            required
          />
          <input
            type="text"
            name="line2"
            placeholder="Landmark / Apartment / Suite (Optional)"
            value={form.line2}
            onChange={handleChange}
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              name="city"
              placeholder="City *"
              value={form.city}
              onChange={handleChange}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              required
            />
            <input
              type="text"
              name="state"
              placeholder="State *"
              value={form.state}
              onChange={handleChange}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              name="pincode"
              placeholder="Pincode / ZIP *"
              value={form.pincode}
              onChange={handleChange}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              required
            />
            <input
              type="text"
              name="country"
              placeholder="Country *"
              value={form.country}
              onChange={handleChange}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
              required
            />
          </div>

          <input
            type="tel"
            name="phone"
            placeholder="Contact Phone Number"
            value={form.phone}
            onChange={handleChange}
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-black"
          />

          <label className="flex items-center gap-2 text-xs font-semibold text-gray-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              name="isDefault"
              checked={form.isDefault}
              onChange={handleChange}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            Set as default delivery address
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-black text-white hover:bg-gray-800 disabled:opacity-50 font-bold py-3.5 rounded-xl transition-all"
          >
            {saving ? 'Saving...' : editingId ? 'Update Address' : 'Save Address'}
          </button>
        </form>
      </div>

      {/* Saved Addresses List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-2">
          <FiHome className="text-indigo-600" /> Saved Addresses
        </h2>

        {loading ? (
          <p className="text-gray-400 text-sm">Loading saved addresses...</p>
        ) : savedAddresses.length === 0 ? (
          <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-8 text-center">
            <p className="text-gray-400 text-sm">No saved addresses yet. Add your first address using the form.</p>
          </div>
        ) : (
          savedAddresses.map((addr) => (
            <div
              key={addr._id}
              className={`bg-gray-50 border rounded-2xl p-6 transition-all ${
                addr.isDefault ? 'border-indigo-500 ring-1 ring-indigo-500/20' : 'border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider bg-gray-200 text-gray-800 px-2.5 py-0.5 rounded-full">
                      {addr.label || 'Home'}
                    </span>
                    {addr.isDefault && (
                      <span className="text-xs font-bold text-indigo-600 flex items-center gap-1">
                        <FiCheckCircle className="h-3.5 w-3.5" /> Default
                      </span>
                    )}
                  </div>
                  {addr.fullName && <p className="font-bold text-gray-900 text-sm mt-2">{addr.fullName}</p>}
                  <p className="text-gray-800 text-sm mt-1">{addr.line1}</p>
                  {addr.line2 && <p className="text-gray-600 text-sm">{addr.line2}</p>}
                  <p className="text-gray-600 text-sm">
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-gray-500 text-xs">{addr.country}</p>
                  {addr.phone && (
                    <p className="text-gray-500 text-xs mt-2 flex items-center gap-1.5">
                      <FiPhone className="h-3.5 w-3.5" /> {addr.phone}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(addr)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <FiEdit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(addr._id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"
                  >
                    <FiTrash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>

              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => handleSetDefault(addr._id)}
                  className="mt-4 text-xs font-semibold text-gray-600 hover:text-black underline"
                >
                  Set as default
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Address;
