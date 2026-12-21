import { useState } from 'react'
import { X, LogIn, UserCheck, ShieldCheck, LogOut, Package } from 'lucide-react'

const ADMIN_EMAIL = 'shajithahamed2008@gmail.com'

export default function AuthProfileModal({
  open,
  onClose,
  account,
  onSignIn,
  onSignOut,
  activePersona,
  wishlistCount,
  ordersCount = 0,
  onOpenOrders,
  onOpenAdmin,
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  if (!open) return null

  const isAdmin = account?.email?.toLowerCase() === ADMIN_EMAIL

  function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) return
    const cleanEmail = email.trim().toLowerCase()
    const cleanName = name.trim() || cleanEmail.split('@')[0]
    onSignIn({ name: cleanName, email: cleanEmail })
    setName('')
    setEmail('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {account ? (
              <UserCheck className="h-4 w-4 text-emerald-600" />
            ) : (
              <LogIn className="h-4 w-4 text-gray-900" />
            )}
            <h3 className="font-display text-base font-bold text-gray-950">
              {account ? 'User Profile' : 'Sign In to ShopGenius'}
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

        {account ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFB] p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-950 text-sm font-bold text-white uppercase">
                {account.name.slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-bold text-gray-950">{account.name}</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isAdmin
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {isAdmin && <ShieldCheck className="h-3 w-3" />}
                    {isAdmin ? 'Admin' : 'Shopper'}
                  </span>
                </div>
                <p className="truncate text-xs text-gray-500">{account.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#FAFAFB] p-3">
                <span className="block text-gray-400">Style Profile</span>
                <span className="mt-0.5 block font-semibold text-gray-800 truncate">
                  {activePersona?.name || 'New Visitor'}
                </span>
              </div>
              <div className="rounded-xl bg-[#FAFAFB] p-3">
                <span className="block text-gray-400">Wishlist</span>
                <span className="mt-0.5 block font-semibold text-gray-800">
                  {wishlistCount} items
                </span>
              </div>
              <div className="rounded-xl bg-[#FAFAFB] p-3">
                <span className="block text-gray-400">Orders</span>
                <span className="mt-0.5 block font-semibold text-gray-800">
                  {ordersCount} placed
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {onOpenOrders && (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenOrders()
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
                >
                  <Package className="h-3.5 w-3.5" />
                  Order History
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenAdmin()
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Open Admin Page
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onSignOut()
                  onClose()
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-700">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shajith Ahamed"
                className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-gray-950 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 cursor-pointer"
            >
              Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
