import { Heart, Plus, Sparkles, Star } from 'lucide-react'

export default function ProductCard({
  product,
  onSelect,
  onAddToBag,
  isWishlisted,
  onToggleWishlist,
  showAiMeta = false,
}) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/75 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="h-full w-full block cursor-pointer"
        >
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {showAiMeta && product.scores && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-950/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-emerald-400" />
              {Math.round(product.scores.hybrid * 100)}% Match
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-xs">
              New · Cold Start
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-xs backdrop-blur-sm transition hover:scale-105 hover:text-rose-500 cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Quick Add */}
        <button
          type="button"
          onClick={() => onAddToBag(product)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-gray-950/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 hover:bg-gray-950 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-gray-400">
            <span>{product.brand}</span>
            <span className="inline-flex items-center gap-0.5 text-gray-600">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {product.rating}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(product)}
            className="mt-1 text-left text-sm font-semibold text-gray-900 line-clamp-1 hover:underline cursor-pointer"
          >
            {product.title}
          </button>

          <p className="mt-0.5 text-xs text-gray-500">
            {product.fabric} · {product.occasion}
          </p>

          {showAiMeta && product.reason && (
            <p className="mt-2 rounded-lg bg-gray-50 px-2.5 py-1.5 text-[11px] font-medium text-gray-600">
              {product.reason}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-gray-950">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <span
            className="h-3.5 w-3.5 rounded-full border border-black/15"
            style={{ backgroundColor: product.colorHex }}
            title={product.color}
          />
        </div>
      </div>
    </div>
  )
}
