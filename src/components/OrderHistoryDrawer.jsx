import { X, Package, CheckCircle2, RotateCcw } from 'lucide-react'

function formatOrderDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function OrderHistoryDrawer({
  open,
  onClose,
  orders,
  onBuyAgain,
  onSelectProduct,
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-gray-900" />
            <h3 className="font-display text-sm font-bold text-gray-950">
              Order History ({orders.length})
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
          {orders.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
              <Package className="h-10 w-10 opacity-40" />
              <p className="mt-3 text-sm font-medium text-gray-600">No orders yet</p>
              <p className="mt-1 text-xs">
                Items you check out from your bag will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-gray-100 bg-[#FAFAFB] p-4"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-gray-200/70 pb-3">
                    <div>
                      <p className="text-xs font-bold text-gray-950">{order.id}</p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {formatOrderDate(order.createdAt)}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      {order.status || 'Confirmed'}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={`${order.id}-${item.id}-${idx}`}
                        className="flex items-center gap-3 rounded-xl bg-white p-2.5 border border-gray-100"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          onClick={() => {
                            if (onSelectProduct) {
                              onSelectProduct(item)
                              onClose()
                            }
                          }}
                          className="h-12 w-10 rounded-lg object-cover bg-gray-200 cursor-pointer"
                        />
                        <div className="flex-1 min-w-0">
                          <p
                            onClick={() => {
                              if (onSelectProduct) {
                                onSelectProduct(item)
                                onClose()
                              }
                            }}
                            className="truncate text-xs font-semibold text-gray-900 hover:underline cursor-pointer"
                          >
                            {item.title}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            Qty {item.qty} · ₹{Number(item.price).toLocaleString('en-IN')}
                          </p>
                        </div>
                        {onBuyAgain && (
                          <button
                            type="button"
                            onClick={() => onBuyAgain(item)}
                            title="Buy again"
                            className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:border-gray-300 hover:bg-gray-50 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Buy
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-gray-200/70 pt-2.5 text-xs">
                    <span className="text-gray-500">
                      Paid via <span className="font-medium text-gray-700">{order.paymentMethod}</span>
                      {order.paymentDetail ? ` (${order.paymentDetail})` : ''}
                    </span>
                    <span className="font-bold text-gray-950">
                      ₹{Number(order.total).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
