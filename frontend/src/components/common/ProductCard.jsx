import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Star, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { addToCartThunk } from '../../store/slices/cartSlice';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency, resolveImageUrl } from '../../utils/formatters';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const hasDiscount = Number(product.discountPercent) > 0;
  const inStock = product.stock > 0;
  const imageSrc = resolveImageUrl(product.images?.[0]);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      navigate('/login', { state: { from: `/products/${product.slug || product.id}` } });
      return;
    }

    if (!inStock) return;
    setAdding(true);
    try {
      await dispatch(addToCartThunk({ productId: product.id, quantity: 1 })).unwrap();
      setAdded(true);
      toast.success(`Added "${product.name}" to cart`);
      setTimeout(() => setAdded(false), 1400);
    } catch (err) {
      toast.error(err || 'Could not add to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link
      to={`/products/${product.slug || product.id}`}
      className="group card-surface flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
              -{Math.round(product.discountPercent)}%
            </span>
          )}
          {!inStock && (
            <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-white">
              Out of Stock
            </span>
          )}
          {inStock && product.stock <= 5 && (
            <span className="rounded-lg bg-amber-500/95 px-2.5 py-1 text-xs font-semibold text-white">
              Only {product.stock} left
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-indigo-600 truncate">
            {product.category?.name || product.brand}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-600 shrink-0">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(product.avgRating || 0).toFixed(1)}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
          {product.name}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">{product.brand}</p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-slate-900">
              {formatCurrency(product.discountedPrice ?? product.price)}
            </div>
            {hasDiscount && (
              <div className="text-xs text-slate-400 line-through">
                {formatCurrency(product.price)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!inStock || adding}
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to cart`}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
              !inStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : added
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white hover:bg-indigo-600'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                {adding ? 'Adding...' : 'Add'}
              </>
            )}
          </button>
        </div>
      </div>
    </Link>
  );
}
