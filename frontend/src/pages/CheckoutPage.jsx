import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CreditCard, Banknote, ShieldCheck, MapPin, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCart } from '../store/slices/cartSlice';
import { orderService, userService } from '../services/api';
import { formatCurrency, resolveImageUrl, FALLBACK_PRODUCT_IMAGE } from '../utils/formatters';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items, subtotal, discountAmount, shippingFee, totalAmount, loading } = useSelector(
    (state) => state.cart
  );

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    shippingName: user?.name || '',
    shippingPhone: user?.phone || '',
    shippingAddress: '',
    shippingCity: '',
    shippingState: '',
    shippingPostalCode: '',
    notes: '',
    saveAddress: true,
    paymentMethod: 'SIMULATED_ONLINE',
    simulatedCardNumber: '4242 •••• •••• 4242',
    simulatedExpiry: '12/28',
    simulatedCvv: '842',
  });

  useEffect(() => {
    dispatch(fetchCart());
    userService
      .getProfile()
      .then((res) => {
        const addrs = res.data?.user?.addresses || [];
        setSavedAddresses(addrs);
        const def = addrs.find((a) => a.isDefault) || addrs[0];
        if (def) {
          setForm((prev) => ({
            ...prev,
            shippingName: def.fullName,
            shippingPhone: def.phone,
            shippingAddress: def.street,
            shippingCity: def.city,
            shippingState: def.state,
            shippingPostalCode: def.postalCode,
            saveAddress: false,
          }));
        }
      })
      .catch(() => {});
  }, [dispatch]);

  const applySavedAddress = (addr) => {
    setForm((prev) => ({
      ...prev,
      shippingName: addr.fullName,
      shippingPhone: addr.phone,
      shippingAddress: addr.street,
      shippingCity: addr.city,
      shippingState: addr.state,
      shippingPostalCode: addr.postalCode,
      saveAddress: false,
    }));
  };

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        shippingName: form.shippingName.trim(),
        shippingPhone: form.shippingPhone.trim(),
        shippingAddress: form.shippingAddress.trim(),
        shippingCity: form.shippingCity.trim(),
        shippingState: form.shippingState.trim(),
        shippingPostalCode: form.shippingPostalCode.trim(),
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim() || undefined,
        saveAddress: form.saveAddress,
        simulatedCardLast4:
          form.paymentMethod === 'SIMULATED_ONLINE'
            ? form.simulatedCardNumber.slice(-4)
            : undefined,
      };

      const res = await orderService.create(payload);
      await dispatch(fetchCart());
      toast.success('Order placed successfully!');
      navigate(`/orders/success/${res.data.order.id}`, {
        state: { order: res.data.order },
        replace: true,
      });
    } catch (err) {
      toast.error(err.message || 'Could not place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="card-surface p-10 space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">No items to check out</h1>
          <p className="text-sm text-slate-500">Add products to your cart before checking out.</p>
          <Link to="/products" className="btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Checkout</h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete shipping details and select your preferred payment method.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Addresses Quick Picker */}
          {savedAddresses.length > 0 && (
            <div className="card-surface p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <MapPin className="h-4 w-4 text-indigo-600" />
                Saved Addresses
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="rounded-xl border border-slate-200 p-3 text-left text-xs transition hover:border-indigo-400 hover:bg-indigo-50/40"
                  >
                    <p className="font-semibold text-slate-900">{addr.fullName}</p>
                    <p className="text-slate-600 mt-0.5">
                      {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-slate-400 mt-0.5">{addr.phone}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Shipping Information</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.shippingName}
                  onChange={handleChange('shippingName')}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  minLength={7}
                  value={form.shippingPhone}
                  onChange={handleChange('shippingPhone')}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Street Address *
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={form.shippingAddress}
                onChange={handleChange('shippingAddress')}
                placeholder="House no., Street, Apartment / Landmark"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">City *</label>
                <input
                  type="text"
                  required
                  value={form.shippingCity}
                  onChange={handleChange('shippingCity')}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">State *</label>
                <input
                  type="text"
                  required
                  value={form.shippingState}
                  onChange={handleChange('shippingState')}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Postal Code *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={form.shippingPostalCode}
                  onChange={handleChange('shippingPostalCode')}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={handleChange('notes')}
                placeholder="Leave package at reception or call upon arrival"
                className="input-field"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={form.saveAddress}
                onChange={handleChange('saveAddress')}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Save this shipping address to my profile
            </label>
          </div>

          {/* Payment Method */}
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Payment Method</h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  form.paymentMethod === 'SIMULATED_ONLINE'
                    ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="SIMULATED_ONLINE"
                  checked={form.paymentMethod === 'SIMULATED_ONLINE'}
                  onChange={handleChange('paymentMethod')}
                  className="mt-1 text-indigo-600"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <CreditCard className="h-4 w-4 text-indigo-600" />
                    Simulated Online Payment
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Instant demonstration payment authorization (no real card charged).
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  form.paymentMethod === 'COD'
                    ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={form.paymentMethod === 'COD'}
                  onChange={handleChange('paymentMethod')}
                  className="mt-1 text-indigo-600"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Banknote className="h-4 w-4 text-emerald-600" />
                    Cash on Delivery
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Pay in cash or UPI upon delivery at your doorstep.
                  </p>
                </div>
              </label>
            </div>

            {form.paymentMethod === 'SIMULATED_ONLINE' && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-900">
                    Simulated Payment Sandbox
                  </span>
                  <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    DEMO MODE ONLY
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Test Card Number
                    </label>
                    <input
                      type="text"
                      value={form.simulatedCardNumber}
                      onChange={handleChange('simulatedCardNumber')}
                      className="input-field bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Exp
                      </label>
                      <input
                        type="text"
                        value={form.simulatedExpiry}
                        onChange={handleChange('simulatedExpiry')}
                        className="input-field bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={form.simulatedCvv}
                        onChange={handleChange('simulatedCvv')}
                        className="input-field bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5">
          <div className="card-surface sticky top-32 p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={resolveImageUrl(item.product.images?.[0])}
                    alt={item.product.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover bg-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-slate-900">{item.product.name}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount Savings</span>
                  <span className="font-semibold">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-medium text-slate-900">
                  {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
                <span>Final Payable</span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
              <Lock className="h-4 w-4" />
              {submitting ? 'Processing Order...' : `Place Order • ${formatCurrency(totalAmount)}`}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Totals are verified against live inventory on the server.
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
