import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import { adminService } from '../../services/api';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../../utils/formatters';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const m = data?.metrics || {};
  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(m.totalRevenue),
      icon: DollarSign,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Orders',
      value: m.totalOrders ?? 0,
      icon: ShoppingBag,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Customers',
      value: m.totalCustomers ?? 0,
      icon: Users,
      accent: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Catalog Products',
      value: m.totalProducts ?? 0,
      icon: Package,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Pending Orders',
      value: m.pendingOrders ?? 0,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Delivered Orders',
      value: m.deliveredOrders ?? 0,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Low-Stock Alerts',
      value: m.lowStockCount ?? 0,
      icon: AlertTriangle,
      accent: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Executive Overview</h2>
        <p className="text-sm text-slate-500">
          Real-time store revenue, fulfillment velocity, and inventory health.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="card-surface p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-slate-900">{value}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">Revenue Trend</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.charts?.revenueChart || []}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <h3 className="text-base font-bold text-slate-900 mb-4">Units Sold by Category</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.charts?.categoryChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={55}
                />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="unitsSold" name="Units Sold" fill="#0f172a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Low Stock Products */}
        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">Low-Stock Products (≤ 10)</h3>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage Inventory
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {!data?.lowStockProducts?.length ? (
              <p className="p-6 text-sm text-slate-500">All active products have healthy stock.</p>
            ) : (
              data.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.category?.name}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                    {p.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card-surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All Orders
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {!data?.recentOrders?.length ? (
              <p className="p-6 text-sm text-slate-500">No recent orders.</p>
            ) : (
              data.recentOrders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                  <div>
                    <p className="font-mono font-bold text-slate-900">{ord.orderNumber}</p>
                    <p className="text-xs text-slate-500">
                      {ord.user?.name} • {formatDate(ord.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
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
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
