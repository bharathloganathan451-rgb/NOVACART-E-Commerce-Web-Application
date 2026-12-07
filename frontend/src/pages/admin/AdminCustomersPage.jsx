import { useEffect, useState } from 'react';
import { Search, UserCheck, UserX, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/api';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../../utils/formatters';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getCustomers({ search: search.trim() || undefined });
      setCustomers(res.data?.customers || []);
    } catch (err) {
      toast.error(err.message || 'Could not load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const handleToggleStatus = async (customer) => {
    try {
      await adminService.updateCustomerStatus(customer.id, !customer.isActive);
      toast.success(
        `Customer ${!customer.isActive ? 'activated' : 'deactivated'} successfully.`
      );
      loadCustomers();
    } catch (err) {
      toast.error(err.message || 'Could not update customer status');
    }
  };

  const openDetails = async (customerId) => {
    try {
      const res = await adminService.getCustomerDetails(customerId);
      setSelectedCustomer(res.data.customer);
    } catch (err) {
      toast.error(err.message || 'Could not load customer details');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Customer Management</h2>
        <p className="text-sm text-slate-500">
          View registered customers, inspect order history, and manage account status.
        </p>
      </div>

      <div className="card-surface p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email, or phone..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Phone</th>
              <th className="px-5 py-3.5">Orders</th>
              <th className="px-5 py-3.5">Total Spent</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                  Loading customers...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{c.phone || '—'}</td>
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{c.orderCount}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">
                    {formatCurrency(c.totalSpent)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-semibold ${
                        c.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openDetails(c.id)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(c)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                          c.isActive
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {c.isActive ? (
                          <>
                            <UserX className="h-3.5 w-3.5" /> Deactivate
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3.5 w-3.5" /> Activate
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCustomer.email} • Joined {formatDate(selectedCustomer.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedCustomer.addresses?.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Saved Addresses
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedCustomer.addresses.map((a) => (
                    <div key={a.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                      <p className="font-semibold text-slate-900">{a.fullName}</p>
                      <p className="text-slate-600">
                        {a.street}, {a.city}, {a.state} {a.postalCode}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Order History ({selectedCustomer.orders?.length || 0})
              </h4>
              {!selectedCustomer.orders?.length ? (
                <p className="text-sm text-slate-500">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {selectedCustomer.orders.map((ord) => (
                    <div key={ord.id} className="flex items-center justify-between p-3 text-xs">
                      <div>
                        <p className="font-mono font-bold text-slate-900">{ord.orderNumber}</p>
                        <p className="text-slate-500">
                          {formatDate(ord.createdAt)} • {ord.items?.length || 0} item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-lg border px-2 py-0.5 font-semibold ${
                            ORDER_STATUS_STYLES[ord.status] || ''
                          }`}
                        >
                          {ord.status.replaceAll('_', ' ')}
                        </span>
                        <span className="font-bold text-slate-900">
                          {formatCurrency(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
