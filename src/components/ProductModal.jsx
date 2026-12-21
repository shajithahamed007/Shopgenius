import { useEffect, useState } from 'react'
import { X, Plus, Sparkles, Star } from 'lucide-react'

export default function ProductModal({ product, onClose, onAddToBag, onSelectProduct }) {
  const [similar, setSimilar] = useState([])

  useEffect(() => {
    if (!product) return
    fetch(`/api/products/${product.id}/similar`)
      .then((r) => r.json())
      .then((d) => setSimilar(d.items || []))
      .catch(() => setSimilar([]))
  }, [product])

  if (!product) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm hover:text-gray-950 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/5] bg-gray-100">
            <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                <span>{product.brand}</span>
                <span>·</span>
                <span>{product.id}</span>
                <span className="ml-auto inline-flex items-center gap-1 text-gray-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {product.rating} ({product.reviewCount})
                </span>
              </div>

              <h3 className="font-display mt-2 text-2xl font-bold text-gray-950">{product.title}</h3>

              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-xl font-bold text-gray-950">₹{product.price.toLocaleString('en-IN')}</span>
                {product.originalPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-gray-600">{product.description}</p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#FAFAFB] p-3">
                  <span className="block text-gray-400">Fabric</span>
                  <span className="font-semibold text-gray-800">{product.fabric}</span>
                </div>
                <div className="rounded-xl bg-[#FAFAFB] p-3">
                  <span className="block text-gray-400">Occasion</span>
                  <span className="font-semibold text-gray-800">{product.occasion}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToBag(product)
                onClose()
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gray-950 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add to Bag — ₹{product.price.toLocaleString('en-IN')}
            </button>
          </div>
        </div>

        {/* Content-Based Similar Products */}
        {similar.length > 0 && (
          <div className="border-t border-gray-100 bg-[#FAFAFB] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <h4 className="font-display text-sm font-bold text-gray-900">
                Similar Items (TF-IDF Content Embeddings)
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {similar.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="group overflow-hidden rounded-xl border border-gray-200/80 bg-white text-left transition hover:border-gray-300 cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-gray-900">{item.title}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                      {Math.round(item.similarity * 100)}% similar · ₹{item.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
