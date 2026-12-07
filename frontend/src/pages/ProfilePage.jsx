import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  User,
  KeyRound,
  MapPin,
  Package,
  LogOut,
  Plus,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService, userService } from '../services/api';
import { logoutThunk, setUser } from '../store/slices/authSlice';
import { resetCartState } from '../store/slices/cartSlice';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../utils/formatters';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    isDefault: false,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [profRes, ordRes] = await Promise.all([
        userService.getProfile(),
        orderService.getMyOrders(),
      ]);
      const u = profRes.data.user;
      setProfile(u);
      setName(u.name || '');
      setPhone(u.phone || '');
      setOrders(ordRes.data.orders || []);
    } catch (err) {
      toast.error(err.message || 'Could not load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await userService.updateProfile({ name: name.trim(), phone: phone.trim() });
      dispatch(setUser(res.data.user));
      toast.success('Profile updated!');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await userService.changePassword(pwForm);
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await userService.addAddress(addrForm);
      toast.success('Address saved!');
      setShowAddressForm(false);
      setAddrForm({
        fullName: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        isDefault: false,
      });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Could not save address');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await userService.deleteAddress(id);
      toast.success('Address removed');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Could not delete address');
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    dispatch(resetCartState());
    navigate('/');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your personal information, saved addresses, security, and orders.
          </p>
        </div>
        <button type="button" onClick={handleLogout} className="btn-secondary text-rose-600">
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile & Password */}
        <div className="lg:col-span-5 space-y-6">
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <User className="h-5 w-5 text-indigo-600" />
              Profile Details
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="input-field bg-slate-100 text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={savingProfile} className="btn-primary w-full">
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <KeyRound className="h-5 w-5 text-indigo-600" />
              Change Password
            </div>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
                  placeholder="Min 8 chars, upper, lower & number"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={savingPw} className="btn-navy w-full">
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Addresses & Recent Orders */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Addresses */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <MapPin className="h-5 w-5 text-indigo-600" />
                Saved Shipping Addresses
              </div>
              <button
                type="button"
                onClick={() => setShowAddressForm((s) => !s)}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Address
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm((p) => ({ ...p, fullName: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    required
                    placeholder="Phone"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <input
                  required
                  placeholder="Street Address"
                  value={addrForm.street}
                  onChange={(e) => setAddrForm((p) => ({ ...p, street: e.target.value }))}
                  className="input-field"
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm((p) => ({ ...p, state: e.target.value }))}
                    className="input-field"
                  />
                  <input
                    required
                    placeholder="Postal Code"
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm((p) => ({ ...p, postalCode: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) =>
                      setAddrForm((p) => ({ ...p, isDefault: e.target.checked }))
                    }
                  />
                  Set as default address
                </label>
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary py-2 text-xs">
                    Save Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="btn-secondary py-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {!profile?.addresses?.length ? (
              <p className="text-sm text-slate-500">No saved addresses yet.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {profile.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-start justify-between rounded-xl border border-slate-200 p-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">{addr.fullName}</span>
                        {addr.isDefault && (
                          <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600">{addr.street}</p>
                      <p className="text-slate-600">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-slate-400">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order History */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Package className="h-5 w-5 text-indigo-600" />
                Recent Orders
              </div>
              <Link
                to="/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="text-sm text-slate-500">You have not placed any orders yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-mono font-bold text-slate-900">{ord.orderNumber}</p>
                      <p className="text-xs text-slate-500">
                        {formatDate(ord.createdAt)} • {ord.items?.length || 0} item(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${
                          ORDER_STATUS_STYLES[ord.status] || ''
                        }`}
                      >
                        {ord.status.replaceAll('_', ' ')}
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatCurrency(ord.totalAmount)}
                      </span>
                      <Link
                        to={`/orders/${ord.id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Track
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
