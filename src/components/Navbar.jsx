import {
  Sparkles,
  ShoppingBag,
  User,
  MessageSquare,
  Heart,
  Package,
  ShieldCheck,
  LogIn,
} from 'lucide-react'

const ADMIN_EMAIL = 'shajithahamed2008@gmail.com'

export default function Navbar({
  users,
  activeUserId,
  onSelectUser,
  bagCount,
  wishlistCount,
  ordersCount = 0,
  onOpenBag,
  onOpenWishlist,
  onOpenOrders,
  onOpenChat,
  account,
  onOpenAuth,
  onOpenAdmin,
}) {
  const isAdmin = account?.email?.toLowerCase() === ADMIN_EMAIL

  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.05] bg-[#FAFAFB]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand */}
        <a href="#top" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-display text-[17px] font-bold tracking-tight text-gray-900">
            ShopGenius
          </span>
        </a>

        {/* Center: Clean Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-gray-600">
          <a href="#for-you" className="transition-colors hover:text-gray-950">
            For You
          </a>
          <a href="#catalog" className="transition-colors hover:text-gray-950">
            Catalog
          </a>
          <a href="#ai-engine" className="transition-colors hover:text-gray-950">
            AI Engine
          </a>
          <a href="#help" className="transition-colors hover:text-gray-950">
            Help
          </a>
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-1.5 text-gray-600 transition-colors hover:text-gray-950 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            AI Stylist
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </button>
          )}
        </nav>

        {/* Right: Persona Switcher + Wishlist + Bag + Profile/Sign In */}
        <div className="flex items-center gap-2">
          <div className="relative hidden lg:flex items-center">
            <User className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-gray-500" />
            <select
              aria-label="Active Shopper Persona"
              value={activeUserId}
              onChange={(e) => onSelectUser(e.target.value)}
              className="h-9 rounded-full border border-gray-200 bg-white pl-8 pr-7 text-xs font-medium text-gray-700 shadow-2xs transition hover:border-gray-300 focus:outline-none cursor-pointer"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenOrders}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-2xs transition hover:border-gray-300 hover:text-gray-950 cursor-pointer"
            title="Order History"
          >
            <Package className="h-4 w-4" />
            {ordersCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white">
                {ordersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-2xs transition hover:border-gray-300 hover:text-rose-500 cursor-pointer"
            title="Wishlist"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-2xs transition hover:border-gray-300 hover:text-gray-950 cursor-pointer"
            title="Shopping Bag"
          >
            <ShoppingBag className="h-4 w-4" />
            {bagCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gray-900 px-1 text-[10px] font-semibold text-white">
                {bagCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 text-xs font-semibold text-gray-800 shadow-2xs transition hover:border-gray-300 hover:bg-gray-50 cursor-pointer"
            title={account ? 'User Profile' : 'Sign In'}
          >
            {account ? (
              <>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-950 text-[10px] font-bold text-white uppercase">
                  {account.name.slice(0, 1)}
                </span>
                <span className="hidden sm:inline max-w-[90px] truncate">{account.name}</span>
              </>
            ) : (
              <>
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
