import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Logo dark />
            <p className="text-sm leading-relaxed text-slate-400">
              NOVACART delivers thoughtfully curated electronics, modern apparel, and lifestyle
              essentials backed by fast fulfillment and transparent order tracking.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Shop</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/products" className="hover:text-white transition">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?featured=true" className="hover:text-white transition">
                  Featured Collection
                </Link>
              </li>
              <li>
                <Link to="/products?trending=true" className="hover:text-white transition">
                  Trending Now
                </Link>
              </li>
              <li>
                <Link to="/products?sort=newest" className="hover:text-white transition">
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Account</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white transition">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Customer Promise
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>Free express shipping over $100</li>
              <li>30-day hassle-free returns</li>
              <li>Verified secure checkout</li>
              <li>24/7 customer care support</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} NOVACART Commerce. All rights reserved.</p>
          <p>Developed for Full Stack Development Internship at THIRANEX</p>
        </div>
      </div>
    </footer>
  );
}
