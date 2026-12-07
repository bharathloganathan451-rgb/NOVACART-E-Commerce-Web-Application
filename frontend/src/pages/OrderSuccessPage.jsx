import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, CreditCard, ArrowRight } from 'lucide-react';
import { orderService } from '../services/api';
import { formatCurrency, resolveImageUrl, FALLBACK_PRODUCT_IMAGE } from '../utils/formatters';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && id) {
      orderService
        .getById(id)
        .then((res) => setOrder(res.data.order))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Order Confirmed</h1>
        <Link to="/orders" className="btn-primary mt-6">
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="card-surface p-8 sm:p-10 space-y-8">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Thank you for your order!
          </h1>
          <p className="text-sm text-slate-500">
            Your order has been securely recorded. Order Reference:{' '}
            <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
          </p>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:grid-cols-2">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
              <MapPin className="h-3.5 w-3.5" />
              Shipping Destination
            </div>
            <p className="text-sm font-semibold text-slate-900">{order.shippingName}</p>
            <p className="text-xs text-slate-600">
              {order.shippingAddress}, {order.shippingCity}, {order.shippingState}{' '}
              {order.shippingPostalCode}
            </p>
            <p className="text-xs text-slate-500">{order.shippingPhone}</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
              <CreditCard className="h-3.5 w-3.5" />
              Payment & Total
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {order.payment?.method === 'SIMULATED_ONLINE'
                ? 'Simulated Online Payment'
                : 'Cash on Delivery'}
            </p>
            <p className="text-xs text-slate-600">
              Payment Status: <strong>{order.payment?.status || 'PENDING'}</strong>
            </p>
            <p className="text-base font-bold text-indigo-600">
              Total: {formatCurrency(order.totalAmount)}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
            <Package className="h-4 w-4 text-indigo-600" />
            Purchased Products
          </h2>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <img
                  src={resolveImageUrl(item.productImage)}
                  alt={item.productName}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-14 w-14 rounded-xl object-cover bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {item.productName}
                  </p>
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

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to={`/orders/${order.id}`} className="btn-primary px-6 py-3">
            Track Order Status
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/products" className="btn-secondary px-6 py-3">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
