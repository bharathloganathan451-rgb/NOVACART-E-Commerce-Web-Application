import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Star,
  ShoppingBag,
  Zap,
  CheckCircle2,
  AlertCircle,
  Minus,
  Plus,
  ChevronRight,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productService, reviewService } from '../services/api';
import { addToCartThunk } from '../store/slices/cartSlice';
import ProductCard from '../components/common/ProductCard';
import {
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  formatDate,
  resolveImageUrl,
} from '../utils/formatters';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      setLoading(true);
      setSelectedImage(0);
      setQuantity(1);
      try {
        const res = await productService.getById(id);
        if (!active) return;
        setProduct(res.data.product);
        setRelatedProducts(res.data.relatedProducts || []);
      } catch (err) {
        toast.error(err.message || 'Product not found');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 animate-pulse">
          <div className="aspect-square rounded-3xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-4 w-32 rounded bg-slate-200" />
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-6 w-1/3 rounded bg-slate-200" />
            <div className="h-28 w-full rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Product Not Found</h2>
        <p className="mt-2 text-slate-500">The product you requested may have been removed.</p>
        <Link to="/products" className="btn-primary mt-6">
          Browse All Products
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [null];
  const hasDiscount = Number(product.discountPercent) > 0;
  const inStock = product.stock > 0;
  const specs =
    product.specifications && typeof product.specifications === 'object'
      ? Object.entries(product.specifications)
      : [];

  const handleAddToCart = async (goToCheckout = false) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to continue.');
      navigate('/login', { state: { from: `/products/${product.slug || product.id}` } });
      return;
    }

    setAdding(true);
    try {
      await dispatch(addToCartThunk({ productId: product.id, quantity })).unwrap();
      if (goToCheckout) {
        navigate('/checkout');
      } else {
        toast.success(`Added ${quantity} × "${product.name}" to your cart.`);
      }
    } catch (err) {
      toast.error(err || 'Could not update cart');
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in to post a review.');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewService.submit({
        productId: product.id,
        rating,
        title: reviewTitle.trim() || undefined,
        comment: reviewComment.trim(),
      });
      toast.success('Review submitted!');
      setReviewTitle('');
      setReviewComment('');
      const refreshed = await productService.getById(id);
      setProduct(refreshed.data.product);
    } catch (err) {
      toast.error(err.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-indigo-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-indigo-600">
          Products
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              to={`/products?category=${product.category.slug}`}
              className="hover:text-indigo-600"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-medium text-slate-900">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="card-surface overflow-hidden bg-white p-2">
            <img
              src={resolveImageUrl(images[selectedImage])}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
              className="aspect-square w-full rounded-xl object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === idx
                      ? 'border-indigo-600 ring-2 ring-indigo-600/20'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveImageUrl(img)}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {product.brand}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {product.category?.name}
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-slate-900">
                  {Number(product.avgRating || 0).toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">
                  ({product.reviewCount || 0} reviews)
                </span>
              </div>
              <span className="text-slate-300">|</span>
              {inStock ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  In Stock ({product.stock} available)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                  <AlertCircle className="h-4 w-4" />
                  Currently Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Price Block */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-slate-900">
                {formatCurrency(product.discountedPrice ?? product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-slate-400 line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    Save {Math.round(product.discountPercent)}%
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Inclusive of quality assurance • Free shipping on orders over $100
            </p>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-slate-700">Quantity</span>
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  disabled={!inStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-slate-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!inStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!inStock || adding}
                onClick={() => handleAddToCart(false)}
                className="btn-navy py-3.5 text-sm"
              >
                <ShoppingBag className="h-4 w-4" />
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
              <button
                type="button"
                disabled={!inStock || adding}
                onClick={() => handleAddToCart(true)}
                className="btn-primary py-3.5 text-sm"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
            <div className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-3.5 py-2.5">
              <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>Dispatches within 24 hours</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>1-Year Manufacturer Warranty</span>
            </div>
          </div>

          {/* Specifications */}
          {specs.length > 0 && (
            <div className="card-surface overflow-hidden">
              <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
                <h3 className="text-sm font-bold text-slate-900">Technical Specifications</h3>
              </div>
              <dl className="divide-y divide-slate-100">
                {specs.map(([key, val]) => (
                  <div key={key} className="grid grid-cols-3 gap-4 px-5 py-3 text-sm">
                    <dt className="font-medium text-slate-500">{key}</dt>
                    <dd className="col-span-2 font-medium text-slate-900">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 border-t border-slate-200 pt-12">
        <div className="lg:col-span-5">
          <div className="card-surface p-6">
            <h2 className="font-display text-xl font-bold text-slate-900">Write a Review</h2>
            <p className="mt-1 text-xs text-slate-500">
              Share your experience with other NOVACART shoppers.
            </p>
            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                        rating >= num
                          ? 'border-amber-300 bg-amber-50 text-amber-700'
                          : 'border-slate-200 text-slate-400'
                      }`}
                    >
                      {num} ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Headline (optional)
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize your thoughts"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Review
                </label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="What did you like or dislike?"
                  className="input-field"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="btn-primary w-full"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>
          {!product.reviews || product.reviews.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No written reviews yet. Be the first to review this product!
            </div>
          ) : (
            product.reviews.map((rev) => (
              <div key={rev.id} className="card-surface p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">
                      {rev.rating} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900">
                      {rev.user?.name || 'Verified Customer'}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                </div>
                {rev.title && <p className="text-sm font-semibold text-slate-900">{rev.title}</p>}
                <p className="text-sm text-slate-600">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-slate-200 pt-12">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Related Products
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
