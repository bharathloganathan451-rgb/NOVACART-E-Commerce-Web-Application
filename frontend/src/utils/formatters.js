const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600" fill="none">
      <rect width="600" height="600" fill="#F1F5F9"/>
      <rect x="210" y="210" width="180" height="180" rx="24" fill="#E2E8F0"/>
      <path d="M250 330L290 290L325 325L350 300L370 330H250Z" fill="#94A3B8"/>
      <circle cx="275" cy="260" r="14" fill="#94A3B8"/>
      <text x="300" y="435" text-anchor="middle" fill="#64748B" font-family="sans-serif" font-size="18" font-weight="600">NOVACART</text>
    </svg>`
  );

export function resolveImageUrl(src) {
  if (!src) return FALLBACK_PRODUCT_IMAGE;
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  if (src.startsWith('/uploads')) {
    return `${BACKEND_ORIGIN}${src}`;
  }
  return src;
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateString));
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export const ORDER_STEPS = [
  { key: 'PLACED', label: 'Order Placed', description: 'Order received by NOVACART' },
  { key: 'CONFIRMED', label: 'Order Confirmed', description: 'Verified & queued for fulfillment' },
  { key: 'PROCESSING', label: 'Processing', description: 'Items picked and quality checked' },
  { key: 'SHIPPED', label: 'Shipped', description: 'Dispatched with courier partner' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', description: 'Arriving at your address today' },
  { key: 'DELIVERED', label: 'Delivered', description: 'Package delivered successfully' },
];

export const ORDER_STATUS_STYLES = {
  PLACED: 'bg-slate-100 text-slate-700 border-slate-200',
  CONFIRMED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PROCESSING: 'bg-amber-50 text-amber-700 border-amber-200',
  SHIPPED: 'bg-sky-50 text-sky-700 border-sky-200',
  OUT_FOR_DELIVERY: 'bg-violet-50 text-violet-700 border-violet-200',
  DELIVERED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const PAYMENT_STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  REFUNDED: 'bg-slate-100 text-slate-700 border-slate-200',
};
