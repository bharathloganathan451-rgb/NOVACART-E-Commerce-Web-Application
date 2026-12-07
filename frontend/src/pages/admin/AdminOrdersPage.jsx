import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/api';
import {
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
} from '../../utils/formatters';

const ORDER_STATUSES = [
  'PLACED',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [nextPaymentStatus, setNextPaymentStatus] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await adminService.getOrders({
        search: search.trim() || undefined,
        status: statusFilter,
        limit: 50,
      });
      setOrders(res.data?.orders || []);
    } catch (err) {
      toast.error(err.message || 'Could not load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [search, statusFilter]);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setNextPaymentStatus(order.payment?.status || 'PENDING');
    setNote('');
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      await adminService.updateOrderStatus(selectedOrder.id, {
        status: nextStatus,
        paymentStatus: nextPaymentStatus,
        note: note.trim() || undefined,
      });
      toast.success('Order updated successfully!');
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      toast.error(err.message || 'Failed to update order');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Order Management</h2>
        <p className="text-sm text-slate-500">
          Inspect orders, advance fulfillment stages, update payment status, or cancel orders.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order #, customer name, or email..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto min-w-[180px]"
        >
          <option value="ALL">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Order #</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Total</th>
              <th className="px-5 py-3.5">Order Status</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                  No orders matched your criteria.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-mono font-bold text-slate-900">
                    {ord.orderNumber}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{ord.user?.name}</p>
                    <p className="text-xs text-slate-500">{ord.user?.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDateTime(ord.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">
                    {formatCurrency(ord.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                        ORDER_STATUS_STYLES[ord.status] || ''
                      }`}
                    >
                      {ord.status.replaceAll('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {ord.payment && (
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                          PAYMENT_STATUS_STYLES[ord.payment.status] || ''
                        }`}
                      >
                        {ord.payment.method === 'COD' ? 'COD' : 'Online'} • {ord.payment.status}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openOrderModal(ord)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Update
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Update Order Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Manage Order {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedOrder.shippingName} • {selectedOrder.shippingCity},{' '}
                  {selectedOrder.shippingState}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
              <p className="font-bold uppercase tracking-wider text-slate-500">Order Items</p>
              {selectedOrder.items?.map((item) => (
                <div key={item.id} className="flex justify-between text-slate-700">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatCurrency(item.lineTotal)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900 text-sm">
                <span>Total</span>
                <span>{formatCurrency(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            <form onSubmit={handleUpdateOrder} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Order Status
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    disabled={selectedOrder.status === 'CANCELLED'}
                    className="input-field"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replaceAll('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={nextPaymentStatus}
                    onChange={(e) => setNextPaymentStatus(e.target.value)}
                    className="input-field"
                  >
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tracking Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., Dispatched via BlueDart AWB #94821"
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="btn-secondary"
                >
                  Close
                </button>
                <button type="submit" disabled={updating} className="btn-primary">
                  {updating ? 'Saving...' : 'Save Order Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
