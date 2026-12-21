import { X, Heart, Plus, Trash2 } from 'lucide-react'

export default function WishlistDrawer({
  open,
  onClose,
  items,
  onRemove,
  onMoveToBag,
  onSelectProduct,
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <h3 className="font-display text-sm font-bold text-gray-950">
              Your Wishlist ({items.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
              <Heart className="h-10 w-10 opacity-30" />
              <p className="mt-3 text-sm font-medium text-gray-600">No saved pieces yet</p>
              <p className="mt-1 text-xs">Tap the heart icon on any product to save it here.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-[#FAFAFB] p-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProduct(item)
                      onClose()
                    }}
                    className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-200 cursor-pointer"
                  >
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-gray-900">{item.title}</p>
                    <p className="text-[11px] font-bold text-gray-950">
                      ₹{item.price.toLocaleString('en-IN')}
                    </p>
                    <button
                      type="button"
                      onClick={() => onMoveToBag(item)}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-gray-950 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-gray-800 cursor-pointer"
                    >
                      <Plus className="h-2.5 w-2.5" /> Move to Bag
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-500 cursor-pointer"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
