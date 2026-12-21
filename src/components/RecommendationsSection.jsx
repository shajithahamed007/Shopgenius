import { SlidersHorizontal, Sparkles } from 'lucide-react'
import ProductCard from './ProductCard'

const ONBOARDING_CATS = ['Tops', 'Outerwear', 'Dresses', 'Bottoms', 'Footwear', 'Accessories']

export default function RecommendationsSection({
  activeUser,
  recommendations,
  mode,
  alpha,
  onAlphaChange,
  coldStartPrefs,
  onToggleColdStartPref,
  tasteSignals = [],
  onSelectProduct,
  onAddToBag,
  wishlistIds,
  onToggleWishlist,
}) {
  const isColdStart = activeUser?.isColdStart

  return (
    <section id="for-you" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Sparkles className="h-3.5 w-3.5" />
              {mode === 'cold_start_popularity_diversity'
                ? 'Cold-Start Strategy · Popularity + Diversity'
                : mode === 'session_content_hybrid'
                  ? 'Cold-Start Resolved · Live Session Content'
                  : 'Hybrid Engine · Content + Collaborative'}
            </div>
            <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Curated for {activeUser?.name?.split('·')[0].trim() || 'You'}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{activeUser?.description}</p>
            {tasteSignals.length > 0 && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                Taste adapted from: “{tasteSignals[tasteSignals.length - 1]}”
              </p>
            )}
          </div>

          {/* Live Hybrid Alpha Slider */}
          <div className="flex flex-col gap-2 rounded-2xl border border-gray-200/80 bg-[#FAFAFB] px-4 py-3 sm:min-w-[300px]">
            <div className="flex items-center justify-between text-xs font-medium text-gray-700">
              <span className="inline-flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
                Hybrid Blend (α = {alpha.toFixed(2)})
              </span>
              <span className="text-[11px] text-gray-500">
                {Math.round(alpha * 100)}% Content · {Math.round((1 - alpha) * 100)}% Collab
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={alpha}
              onChange={(e) => onAlphaChange(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-gray-950"
            />
          </div>
        </div>

        {/* Cold-start quick preference onboarding */}
        {isColdStart && (
          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-gray-200 bg-[#FAFAFB] p-3.5">
            <span className="mr-1 text-xs font-semibold text-gray-700">
              Cold-Start Onboarding — Pick interests (or click any product):
            </span>
            {ONBOARDING_CATS.map((cat) => {
              const active = coldStartPrefs.includes(cat)
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onToggleColdStartPref(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-gray-950 text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        )}

        {/* Recommendation Grid */}
        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommendations.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showAiMeta
              onSelect={onSelectProduct}
              onAddToBag={onAddToBag}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
