import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const Customers = () => {
  const [loading, setLoading] = useState(false);
  const [customersList, setCustomersList] = useState([]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/users');
      const items = data.data || (Array.isArray(data) ? data : []);
      setCustomersList(items);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load customers list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold text-white">Registered Customers</h1>
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              <th className="p-5">Name</th>
              <th className="p-5">Email</th>
              <th className="p-5">Verified</th>
              <th className="p-5">Saved Addresses</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {customersList.map((c) => (
              <tr key={c._id} className="hover:bg-slate-800/20">
                <td className="p-5 font-bold text-white">{c.name}</td>
                <td className="p-5">{c.email}</td>
                <td className="p-5">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${c.isEmailVerified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                    {c.isEmailVerified ? 'Verified' : 'Pending'}
                  </span>
                </td>
                <td className="p-5">
                  {c.addresses && c.addresses.length > 0 ? (
                    <ul className="list-disc pl-4 text-xs text-slate-400 space-y-1">
                      {c.addresses.map((a, idx) => (
                        <li key={idx}>{a.addressLine}, {a.city}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-slate-500 text-xs italic">No saved addresses</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Customers;
