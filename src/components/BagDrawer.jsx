import { X, Trash2, ShoppingBag, CheckCircle2, Smartphone, Landmark, Banknote } from 'lucide-react'
import { useState } from 'react'

const PAYMENT_OPTIONS = [
  { id: 'UPI', label: 'UPI', desc: 'GPay, PhonePe, Paytm', icon: Smartphone },
  { id: 'Netbanking', label: 'Netbanking', desc: 'HDFC, ICICI, SBI, Axis', icon: Landmark },
  { id: 'COD', label: 'Cash on Delivery', desc: 'Pay at doorstep', icon: Banknote },
]

export default function BagDrawer({
  open,
  onClose,
  items,
  onRemove,
  onClear,
  onPlaceOrder,
  onViewOrders,
}) {
  const [checkedOut, setCheckedOut] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [upiId, setUpiId] = useState('')
  const [bank, setBank] = useState('HDFC Bank')
  const [paidAmount, setPaidAmount] = useState(0)
  const [lastOrderId, setLastOrderId] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  async function handleCheckout() {
    if (submitting || items.length === 0) return
    setSubmitting(true)
    const paymentDetail =
      paymentMethod === 'Netbanking' ? bank : paymentMethod === 'UPI' ? upiId.trim() : ''
    try {
      const created = onPlaceOrder
        ? await onPlaceOrder({
            items,
            total: subtotal,
            paymentMethod,
            paymentDetail,
          })
        : null
      setLastOrderId(created?.id || '')
      setPaidAmount(subtotal)
      onClear()
      setCheckedOut(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-gray-900" />
            <h3 className="font-display text-sm font-bold text-gray-950">
              Your Bag ({items.reduce((s, i) => s + i.qty, 0)})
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
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500" />
              <h4 className="font-display mt-3 text-lg font-bold text-gray-950">
                Payment Successful (Demo)
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                Paid <span className="font-semibold text-gray-800">₹{paidAmount.toLocaleString('en-IN')}</span> via{' '}
                <span className="font-semibold text-gray-800">{paymentMethod}</span>
                {paymentMethod === 'Netbanking' ? ` (${bank})` : ''}.
              </p>
              {lastOrderId && (
                <p className="mt-1.5 text-[11px] font-medium text-gray-500">
                  Order ID: <span className="font-semibold text-gray-800">{lastOrderId}</span>
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {onViewOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      setCheckedOut(false)
                      onClose()
                      onViewOrders()
                    }}
                    className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                  >
                    View Order History
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCheckedOut(false)
                    onClose()
                  }}
                  className="rounded-full bg-gray-950 px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
              <ShoppingBag className="h-10 w-10 opacity-40" />
              <p className="mt-3 text-sm font-medium text-gray-600">Your bag is empty</p>
              <p className="mt-1 text-xs">Add pieces from the catalog or AI Stylist.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-[#FAFAFB] p-3"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-16 w-14 rounded-xl object-cover bg-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-semibold text-gray-900">{item.title}</p>
                    <p className="text-[11px] text-gray-500">
                      Qty {item.qty} · ₹{item.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

              {/* Dummy Payment Options */}
              <div className="pt-3 border-t border-gray-100">
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                  Select Payment Method
                </p>
                <div className="space-y-2">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const active = paymentMethod === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                          active
                            ? 'border-gray-950 bg-gray-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-950">{opt.label}</p>
                          <p className="text-[11px] text-gray-500">{opt.desc}</p>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            active ? 'border-gray-950 bg-gray-950' : 'border-gray-300'
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>

                {paymentMethod === 'UPI' && (
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="Enter UPI ID (e.g. name@okaxis)"
                    className="mt-2.5 h-9 w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 text-xs focus:outline-none"
                  />
                )}

                {paymentMethod === 'Netbanking' && (
                  <select
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    className="mt-2.5 h-9 w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3 text-xs focus:outline-none"
                  >
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>State Bank of India</option>
                    <option>Axis Bank</option>
                    <option>Kotak Mahindra Bank</option>
                  </select>
                )}
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="border-t border-gray-100 p-5">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="text-gray-500">Total ({paymentMethod})</span>
              <span className="font-bold text-gray-950">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <button
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
              className="w-full rounded-full bg-gray-950 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Placing Order...' : `Pay ₹${subtotal.toLocaleString('en-IN')} (${paymentMethod})`}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
