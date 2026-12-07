import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Star,
  Mail,
  Tag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryService, newsletterService, productService } from '../services/api';
import ProductCard from '../components/common/ProductCard';
import ProductSkeleton from '../components/common/ProductSkeleton';
import { FALLBACK_PRODUCT_IMAGE, resolveImageUrl } from '../utils/formatters';

const TESTIMONIALS = [
  {
    name: 'Ananya Rao',
    role: 'Product Designer, Bengaluru',
    quote:
      'Every product feels intentionally curated. My Aether headphones arrived in 48 hours with real-time step-by-step tracking.',
    rating: 5,
  },
  {
    name: 'Siddharth Kapoor',
    role: 'Software Architect, Pune',
    quote:
      'Cleanest checkout experience I have used. Stock counts, specs, and pricing are transparent with zero clutter.',
    rating: 5,
  },
  {
    name: 'Meera Krishnan',
    role: 'Creative Director, Chennai',
    quote:
      'From stoneware dining sets to mechanical keyboards, NOVACART balances minimal aesthetics with everyday utility.',
    rating: 5,
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [specialOffers, setSpecialOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      setLoading(true);
      try {
        const [catRes, trendRes, bestRes, newRes] = await Promise.all([
          categoryService.getAll(),
          productService.getAll({ trending: 'true', limit: 4 }),
          productService.getAll({ sort: 'popular', limit: 4 }),
          productService.getAll({ sort: 'newest', limit: 8 }),
        ]);

        if (!active) return;
        setCategories(catRes.data?.categories || []);
        setTrending(trendRes.data?.products || []);
        setBestSellers(bestRes.data?.products || []);
        const newest = newRes.data?.products || [];
        setNewArrivals(newest.slice(0, 4));
        setSpecialOffers(newest.filter((p) => Number(p.discountPercent) >= 15).slice(0, 4));
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await newsletterService.subscribe(newsletterEmail.trim());
      toast.success(res.message || 'Subscribed!');
      setNewsletterEmail('');
    } catch (err) {
      toast.error(err.message || 'Could not subscribe');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.35),transparent_50%)]" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 lg:px-8">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Season 2026 Collection Now Live
            </span>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
              Precision-Crafted Essentials for Modern Living.
            </h1>
            <p className="max-w-xl text-base text-slate-300 sm:text-lg leading-relaxed">
              Discover flagship audio, ultrabooks, minimalist apparel, and architectural home gear—all
              backed by verified stock, transparent discounts, and live order tracking.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/products" className="btn-primary px-6 py-3 text-base">
                Explore Catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products?featured=true"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-6 py-3 text-base font-semibold text-white transition hover:bg-slate-800"
              >
                Featured Picks
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800 max-w-lg">
              <div>
                <p className="text-xl font-bold text-white">30+</p>
                <p className="text-xs text-slate-400">Curated Products</p>
              </div>
              <div>
                <p className="text-xl font-bold text-white">Free</p>
                <p className="text-xs text-slate-400">Shipping Over $100</p>
              </div>
              <div>
                <p className="text-xl font-bold text-white">24/7</p>
                <p className="text-xs text-slate-400">Live Order Tracking</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-800/40 p-3 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80"
                alt="Aether Studio Headphones Showcase"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-slate-900/90 px-4 py-3">
                <div>
                  <p className="text-xs font-medium text-indigo-300">Featured Release</p>
                  <p className="text-sm font-semibold text-white">Aether Studio ANC Headphones</p>
                </div>
                <Link
                  to="/products/aether-studio-anc-headphones"
                  className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  View Item
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Express Delivery</h3>
              <p className="text-xs text-slate-500">Complimentary shipping on orders $100+</p>
            </div>
          </div>
          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Verified Security</h3>
              <p className="text-xs text-slate-500">Server-verified pricing & JWT protection</p>
            </div>
          </div>
          <div className="card-surface flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">30-Day Returns</h3>
              <p className="text-xs text-slate-500">Instant order cancellation before dispatch</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Browse by Department
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Featured Categories
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                <img
                  src={resolveImageUrl(cat.imageUrl)}
                  alt={cat.name}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                  }}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5">
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {cat.productCount ?? 0} products
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              In High Demand
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Trending Products
            </h2>
          </div>
          <Link
            to="/products?trending=true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Special Offers Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 p-8 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Tag className="h-3.5 w-3.5" />
                Limited-Time Markdowns
              </span>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Save up to 20% on Curated Tech, Audio & Apparel
              </h2>
              <p className="text-sm text-slate-300">
                Discounts are automatically calculated at checkout—no coupon codes needed.
              </p>
            </div>
            <Link to="/products?sort=popular" className="btn-primary shrink-0 px-6 py-3">
              Shop Special Offers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {specialOffers.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {specialOffers.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.slug}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:bg-white/10"
                >
                  <img
                    src={resolveImageUrl(item.images?.[0])}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-16 w-16 shrink-0 rounded-xl object-cover bg-slate-800"
                  />
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-indigo-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {Math.round(item.discountPercent)}% OFF
                    </span>
                    <p className="mt-1 truncate text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-xs text-indigo-300 font-semibold">
                      ${Number(item.discountedPrice).toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Customer Favorites
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Best-Selling Products
            </h2>
          </div>
          <Link
            to="/products?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Fresh Releases
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/products?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Verified Buyers
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Trusted by Modern Shoppers
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card-surface p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">"{t.quote}"</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="card-surface bg-white p-8 sm:p-12 text-center">
          <div className="mx-auto max-w-xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Mail className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Join the NOVACART Insider List
            </h2>
            <p className="text-sm text-slate-500">
              Receive early access to product launches, seasonal drops, and subscriber-only pricing.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field flex-1"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="btn-navy shrink-0 px-6 py-2.5"
              >
                {subscribing ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
