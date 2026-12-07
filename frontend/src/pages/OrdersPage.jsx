import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { orderService } from '../services/api';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  formatDate,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_STYLES,
  resolveImageUrl,
} from '../utils/formatters';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then((res) => setOrders(res.data?.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 space-y-4">
        <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-32 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">My Orders</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your order history and track delivery progress in real time.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="card-surface p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Package className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">No orders placed yet</h2>
          <p className="text-sm text-slate-500">
            Once you complete checkout, your orders and tracking timelines will appear here.
          </p>
          <Link to="/products" className="btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card-surface overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-3.5 text-xs">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <span className="text-slate-500 block">ORDER NUMBER</span>
                    <span className="font-mono font-bold text-slate-900">
                      {order.orderNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">PLACED ON</span>
                    <span className="font-semibold text-slate-800">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">TOTAL</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-lg border px-2.5 py-1 font-semibold ${
                      ORDER_STATUS_STYLES[order.status] || ''
                    }`}
                  >
                    {order.status.replaceAll('_', ' ')}
                  </span>
                  {order.payment && (
                    <span
                      className={`rounded-lg border px-2.5 py-1 font-semibold ${
                        PAYMENT_STATUS_STYLES[order.payment.status] || ''
                      }`}
                    >
                      {order.payment.status}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 overflow-x-auto">
                  {order.items?.slice(0, 4).map((item) => (
                    <img
                      key={item.id}
                      src={resolveImageUrl(item.productImage)}
                      alt={item.productName}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                      }}
                      className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover bg-slate-100"
                    />
                  ))}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {order.items?.[0]?.productName}
                      {order.items?.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                    </p>
                    <p className="text-xs text-slate-500">
                      Deliver to {order.shippingName}, {order.shippingCity}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/orders/${order.id}`}
                  className="btn-navy shrink-0 py-2 px-4 text-xs"
                >
                  Track & View Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
