import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  XCircle,
  ArrowLeft,
  MapPin,
  CreditCard,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../services/api';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  formatDateTime,
  ORDER_STATUS_STYLES,
  ORDER_STEPS,
  PAYMENT_STATUS_STYLES,
  resolveImageUrl,
} from '../utils/formatters';

const CANCELLABLE_STATUSES = new Set(['PLACED', 'CONFIRMED', 'PROCESSING']);

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const res = await orderService.getById(id);
      setOrder(res.data.order);
    } catch (err) {
      toast.error(err.message || 'Could not load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const res = await orderService.cancel(order.id, 'Cancelled by customer');
      setOrder(res.data.order);
      toast.success('Order cancelled and inventory restored.');
    } catch (err) {
      toast.error(err.message || 'Could not cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Order Not Found</h2>
        <Link to="/orders" className="btn-primary mt-6">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.status === 'CANCELLED';
  const currentStepIndex = ORDER_STEPS.findIndex((s) => s.key === order.status);
  const historyList = Array.isArray(order.statusHistory) ? order.statusHistory : [];
  const canCancel = CANCELLABLE_STATUSES.has(order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Order History
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Order {order.orderNumber}
            </h1>
            <span
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                ORDER_STATUS_STYLES[order.status] || ''
              }`}
            >
              {order.status.replaceAll('_', ' ')}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancelOrder}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <XCircle className="h-4 w-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {/* Visual Tracking Timeline */}
      <div className="card-surface p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-6">
          Live Fulfillment Timeline
        </h2>

        {isCancelled ? (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">This order has been cancelled</p>
              <p className="text-xs mt-1">
                Cancelled on {formatDateTime(order.cancelledAt || order.updatedAt)}. Product
                inventory has been restored.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
            {ORDER_STEPS.map((step, idx) => {
              const completed = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              const matchedLog = historyList.find((h) => h.status === step.key);

              return (
                <div key={step.key} className="relative flex md:flex-col items-start md:items-center gap-3 md:text-center">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                      completed
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-white text-slate-400'
                    } ${isCurrent ? 'ring-4 ring-indigo-600/20' : ''}`}
                  >
                    {completed ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold ${
                        completed ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{step.description}</p>
                    {matchedLog?.timestamp && (
                      <p className="text-[10px] text-indigo-600 font-medium mt-1">
                        {formatDateTime(matchedLog.timestamp)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {historyList.length > 0 && (
          <div className="mt-8 border-t border-slate-100 pt-5 space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Activity Log
            </h3>
            <div className="space-y-2">
              {historyList.map((entry, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs"
                >
                  <span className="font-semibold text-slate-800">
                    {entry.status?.replaceAll('_', ' ')} —{' '}
                    <span className="font-normal text-slate-600">{entry.note}</span>
                  </span>
                  <span className="text-slate-400">{formatDateTime(entry.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card-surface p-6 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MapPin className="h-4 w-4 text-indigo-600" />
            Shipping Address
          </div>
          <p className="text-sm font-semibold text-slate-800 pt-1">{order.shippingName}</p>
          <p className="text-sm text-slate-600">{order.shippingAddress}</p>
          <p className="text-sm text-slate-600">
            {order.shippingCity}, {order.shippingState} {order.shippingPostalCode}
          </p>
          <p className="text-xs text-slate-500">Phone: {order.shippingPhone}</p>
          {order.notes && (
            <p className="text-xs text-slate-500 pt-1">Note: {order.notes}</p>
          )}
        </div>

        <div className="card-surface p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CreditCard className="h-4 w-4 text-indigo-600" />
              Payment Summary
            </div>
            {order.payment && (
              <span
                className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                  PAYMENT_STATUS_STYLES[order.payment.status] || ''
                }`}
              >
                {order.payment.status}
              </span>
            )}
          </div>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Method</span>
              <span className="font-medium text-slate-900">
                {order.payment?.method === 'SIMULATED_ONLINE'
                  ? 'Simulated Online Payment'
                  : 'Cash on Delivery'}
              </span>
            </div>
            {order.payment?.transactionRef && (
              <div className="flex justify-between text-slate-600">
                <span>Transaction Ref</span>
                <span className="font-mono text-xs text-slate-800">
                  {order.payment.transactionRef}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {Number(order.discountAmount) > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discounts</span>
                <span>-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>
                {Number(order.shippingFee) === 0 ? 'FREE' : formatCurrency(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 font-bold text-slate-900">
              <span>Total Paid / Payable</span>
              <span>{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card-surface overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 px-6 py-3.5">
          <h3 className="text-sm font-bold text-slate-900">Ordered Items</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {order.items?.map((item) => (
            <div key={item.id} className="flex items-center gap-4 px-6 py-4">
              <img
                src={resolveImageUrl(item.productImage)}
                alt={item.productName}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="h-16 w-16 rounded-xl object-cover bg-slate-100"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{item.productName}</p>
                <p className="text-xs text-slate-500">
                  Qty: {item.quantity} × {formatCurrency(item.finalUnitPrice)}
                </p>
              </div>
              <span className="text-sm font-bold text-slate-900">
                {formatCurrency(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
