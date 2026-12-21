import { Search, SlidersHorizontal } from 'lucide-react'
import ProductCard from './ProductCard'

const CATEGORIES = ['All', 'Tops', 'Outerwear', 'Dresses', 'Bottoms', 'Footwear', 'Accessories']
const OCCASIONS = ['All', 'Workwear', 'Weekend', 'Evening', 'Resort', 'Streetwear', 'Athleisure']

export default function CatalogSection({
  products,
  total,
  category,
  onCategoryChange,
  occasion,
  onOccasionChange,
  maxPrice,
  onMaxPriceChange,
  newOnly,
  onNewOnlyChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
  hasMore,
  onLoadMore,
  onSelectProduct,
  onAddToBag,
  wishlistIds,
  onToggleWishlist,
}) {
  return (
    <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            Full Fashion Catalog
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Showing {products.length} of {total} curated pieces (indexed with TF-IDF text embeddings).
          </p>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search linen, blazer, under ₹5000..."
              className="h-10 w-60 sm:w-72 rounded-full border border-gray-200 bg-white pl-9 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-10 rounded-full border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">New Arrivals (Cold-Start)</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryChange(cat)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
              category === cat
                ? 'bg-gray-950 text-white shadow-xs'
                : 'border border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:text-gray-950'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Extra Filters Bar: Occasion, Max Price, New Arrivals */}
      <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-2xl border border-gray-200/75 bg-white px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters:
        </span>

        <select
          aria-label="Filter by Occasion"
          value={occasion}
          onChange={(e) => onOccasionChange(e.target.value)}
          className="h-8 rounded-full border border-gray-200 bg-[#FAFAFB] px-3 text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
        >
          {OCCASIONS.map((occ) => (
            <option key={occ} value={occ}>
              {occ === 'All' ? 'All Occasions' : occ}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Max Price"
          value={maxPrice}
          onChange={(e) => onMaxPriceChange(e.target.value)}
          className="h-8 rounded-full border border-gray-200 bg-[#FAFAFB] px-3 text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
        >
          <option value="">All Prices</option>
          <option value="3000">Under ₹3,000</option>
          <option value="6000">Under ₹6,000</option>
          <option value="10000">Under ₹10,000</option>
        </select>

        <button
          type="button"
          onClick={() => onNewOnlyChange(!newOnly)}
          className={`h-8 rounded-full px-3.5 text-xs font-medium transition cursor-pointer ${
            newOnly
              ? 'bg-emerald-600 text-white'
              : 'border border-gray-200 bg-[#FAFAFB] text-gray-700 hover:border-gray-300'
          }`}
        >
          New Arrivals Only
        </button>

        {(category !== 'All' || occasion !== 'All' || maxPrice || newOnly || search) && (
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All')
              onOccasionChange('All')
              onMaxPriceChange('')
              onNewOnlyChange(false)
              onSearchChange('')
            }}
            className="ml-auto text-xs font-semibold text-gray-500 hover:text-gray-950 cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSelect={onSelectProduct}
            onAddToBag={onAddToBag}
            isWishlisted={wishlistIds.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
          />
        ))}
      </div>

      {hasMore && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={onLoadMore}
            className="rounded-full border border-gray-300 bg-white px-7 py-2.5 text-sm font-semibold text-gray-800 shadow-2xs transition hover:border-gray-400 hover:bg-gray-50 cursor-pointer"
          >
            Load More Pieces
          </button>
        </div>
      )}
    </section>
  )
}
