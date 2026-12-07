import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  clearCartThunk,
  fetchCart,
  removeCartItemThunk,
  updateCartItemThunk,
} from '../store/slices/cartSlice';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  resolveImageUrl,
} from '../utils/formatters';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const {
    items,
    totalItems,
    subtotal,
    discountAmount,
    discountedSubtotal,
    shippingFee,
    totalAmount,
    freeShippingThreshold,
    loading,
    updatingId,
  } = useSelector((state) => state.cart);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  const handleQuantityChange = async (item, delta) => {
    const nextQty = item.quantity + delta;
    if (nextQty < 1) return;
    if (nextQty > item.product.stock) {
      toast.error(`Maximum available stock is ${item.product.stock}.`);
      return;
    }
    try {
      await dispatch(updateCartItemThunk({ itemId: item.id, quantity: nextQty })).unwrap();
    } catch (err) {
      toast.error(err || 'Could not update quantity');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await dispatch(removeCartItemThunk(itemId)).unwrap();
      toast.success('Removed item from cart');
    } catch (err) {
      toast.error(err || 'Could not remove item');
    }
  };

  const handleClear = async () => {
    try {
      await dispatch(clearCartThunk()).unwrap();
      toast.success('Shopping cart cleared');
    } catch (err) {
      toast.error(err || 'Could not clear cart');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="card-surface p-10 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Sign in to view your cart
          </h1>
          <p className="text-sm text-slate-500">
            Your cart is securely persisted in your NOVACART account across devices.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link to="/login" state={{ from: '/cart' }} className="btn-primary">
              Sign In
            </Link>
            <Link to="/products" className="btn-secondary">
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading && items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="card-surface p-12 space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Your shopping cart is empty
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Explore our latest electronics, apparel, and lifestyle essentials to get started.
          </p>
          <div className="pt-2">
            <Link to="/products" className="btn-primary">
              Start Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - discountedSubtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">{totalItems} item(s) in your bag</p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="text-sm font-semibold text-rose-600 hover:text-rose-700"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Items */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const isBusy = updatingId === item.id;
            const hasDiscount = Number(item.product.discountPercent) > 0;
            return (
              <div
                key={item.id}
                className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  to={`/products/${item.product.slug || item.product.id}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                >
                  <img
                    src={resolveImageUrl(item.product.images?.[0])}
                    alt={item.product.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product.slug || item.product.id}`}
                    className="text-base font-semibold text-slate-900 hover:text-indigo-600 line-clamp-1"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.product.brand} • {item.product.stock} in stock
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(item.product.discountedPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatCurrency(item.product.price)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      disabled={isBusy || item.quantity <= 1}
                      onClick={() => handleQuantityChange(item, -1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || item.quantity >= item.product.stock}
                      onClick={() => handleQuantityChange(item, 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[80px]">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleRemove(item.id)}
                    aria-label={`Remove ${item.product.name}`}
                    className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="card-surface sticky top-32 p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium text-emerald-700">
                  You unlocked FREE express shipping!
                </span>
              ) : (
                <span>
                  Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more for free
                  shipping.
                </span>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Original Subtotal</span>
                <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Product Discounts</span>
                  <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping Fee</span>
                <span className="font-medium text-slate-900">
                  {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full py-3"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              to="/products"
              className="block text-center text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
