import { useEffect, useState, useCallback } from 'react'
import { MessageSquare } from 'lucide-react'
import Navbar from './components/Navbar'
import HeroShowcase from './components/HeroShowcase'
import RunningLookbook from './components/RunningLookbook'
import RecommendationsSection from './components/RecommendationsSection'
import CatalogSection from './components/CatalogSection'
import EngineOverview from './components/EngineOverview'
import HelpSection from './components/HelpSection'
import ProductModal from './components/ProductModal'
import ChatbotDrawer from './components/ChatbotDrawer'
import BagDrawer from './components/BagDrawer'
import WishlistDrawer from './components/WishlistDrawer'
import OrderHistoryDrawer from './components/OrderHistoryDrawer'
import AuthProfileModal from './components/AuthProfileModal'
import AuthGatePage from './components/AuthGatePage'
import AdminModal from './components/AdminModal'

const ADMIN_EMAIL = 'shajithahamed2008@gmail.com'

export default function App() {
  const [users, setUsers] = useState([])
  const [activeUserId, setActiveUserId] = useState('user_cold_start')
  const [alpha, setAlpha] = useState(0.55)
  const [coldStartPrefs, setColdStartPrefs] = useState([])
  const [sessionIds, setSessionIds] = useState([])

  const [recommendations, setRecommendations] = useState([])
  const [recMode, setRecMode] = useState('cold_start_popularity_diversity')

  const [catalog, setCatalog] = useState([])
  const [catalogTotal, setCatalogTotal] = useState(0)
  const [category, setCategory] = useState('All')
  const [occasion, setOccasion] = useState('All')
  const [maxPrice, setMaxPrice] = useState('')
  const [newOnly, setNewOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('popular')
  const [limit, setLimit] = useState(24)

  const [stats, setStats] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [wishlistItems, setWishlistItems] = useState([])
  const [bag, setBag] = useState([])
  const [orders, setOrders] = useState([])
  const [tasteSignals, setTasteSignals] = useState([])

  const [account, setAccount] = useState(() => {
    try {
      const saved = localStorage.getItem('shopgenius_account')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [chatOpen, setChatOpen] = useState(false)
  const [bagOpen, setBagOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [ordersOpen, setOrdersOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setStats(d.stats))
      .catch(() => {})

    fetch('/api/users')
      .then((r) => r.json())
      .then((d) => setUsers(d.users || []))
      .catch(() => {})
  }, [])

  const fetchRecommendations = useCallback(() => {
    const params = new URLSearchParams({
      userId: activeUserId,
      alpha: String(alpha),
      limit: '8',
      sessionIds: sessionIds.join(','),
      prefs: coldStartPrefs.join(','),
    })
    fetch(`/api/recommendations?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setRecommendations(d.items || [])
        setRecMode(d.mode || 'full_hybrid')
      })
      .catch(() => {})
  }, [activeUserId, alpha, sessionIds, coldStartPrefs])

  const fetchCatalog = useCallback(() => {
    const params = new URLSearchParams({
      category,
      occasion,
      maxPrice,
      newOnly: String(newOnly),
      search,
      sort,
      limit: String(limit),
    })
    fetch(`/api/products?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setCatalog(d.items || [])
        setCatalogTotal(d.total || 0)
      })
      .catch(() => {})
  }, [category, occasion, maxPrice, newOnly, search, sort, limit])

  useEffect(() => {
    fetchRecommendations()
  }, [fetchRecommendations])

  useEffect(() => {
    fetchCatalog()
  }, [fetchCatalog])

  const fetchOrders = useCallback(() => {
    if (!account?.email) {
      setOrders([])
      return
    }
    const params = new URLSearchParams({ email: account.email })
    fetch(`/api/orders?${params}`)
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {})
  }, [account?.email])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  // Adapt shopper's fashion taste based on their catalog search queries
  useEffect(() => {
    const clean = search.trim()
    if (clean.length < 3) return
    const timer = setTimeout(() => {
      fetch('/api/taste-signal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: activeUserId, query: clean }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.matchedIds?.length) {
            setSessionIds((prev) => Array.from(new Set([...prev, ...d.matchedIds])))
            setTasteSignals((prev) => [...prev.slice(-4), clean])
          }
        })
        .catch(() => {})
    }, 550)
    return () => clearTimeout(timer)
  }, [search, activeUserId])

  function logInteraction(productId, eventType) {
    setSessionIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]))
    fetch('/api/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: activeUserId, productId, eventType }),
    }).catch(() => {})
  }

  function handleSelectProduct(product) {
    setSelectedProduct(product)
    logInteraction(product.id, 'view')
  }

  function handleAddToBag(product) {
    logInteraction(product.id, 'cart')
    setBag((prev) => {
      const existing = prev.find((i) => i.id === product.id)
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { ...product, qty: 1 }]
    })
  }

  function handleToggleWishlist(productId) {
    logInteraction(productId, 'wishlist')
    setWishlistItems((prev) => {
      const exists = prev.some((p) => p.id === productId)
      if (exists) return prev.filter((p) => p.id !== productId)
      const found =
        catalog.find((p) => p.id === productId) ||
        recommendations.find((p) => p.id === productId)
      return found ? [...prev, found] : prev
    })
  }

  async function handlePlaceOrder({ items, total, paymentMethod, paymentDetail }) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountEmail: account?.email || '',
          accountName: account?.name || 'Shopper',
          userId: activeUserId,
          items,
          total,
          paymentMethod,
          paymentDetail,
        }),
      })
      const data = await res.json()
      if (res.ok && data.order) {
        setOrders((prev) => [data.order, ...prev])
        fetchRecommendations()
        return data.order
      }
    } catch {
      // ignore network error
    }
    return null
  }

  function handleSignIn(userObj) {
    setAccount(userObj)
    localStorage.setItem('shopgenius_account', JSON.stringify(userObj))
  }

  function handleSignOut() {
    setAccount(null)
    localStorage.removeItem('shopgenius_account')
    setAdminOpen(false)
  }

  const activeUser = users.find((u) => u.id === activeUserId) || users[0]
  const wishlistIds = wishlistItems.map((w) => w.id)
  const isAdmin = account?.email?.toLowerCase() === ADMIN_EMAIL

  if (!account) {
    return <AuthGatePage onAuthenticated={handleSignIn} />
  }

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-[#111827]">
      <Navbar
        users={users}
        activeUserId={activeUserId}
        onSelectUser={(id) => {
          setActiveUserId(id)
          setSessionIds([])
        }}
        bagCount={bag.reduce((s, i) => s + i.qty, 0)}
        wishlistCount={wishlistItems.length}
        ordersCount={orders.length}
        onOpenBag={() => setBagOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenChat={() => setChatOpen(true)}
        account={account}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main>
        <HeroShowcase
          featuredItems={recommendations.length ? recommendations : catalog}
          onSelectProduct={handleSelectProduct}
          onOpenChat={() => setChatOpen(true)}
        />

        <RunningLookbook
          items={catalog.length ? catalog : recommendations}
          onSelectProduct={handleSelectProduct}
        />

        <RecommendationsSection
          activeUser={activeUser}
          recommendations={recommendations}
          mode={recMode}
          alpha={alpha}
          onAlphaChange={setAlpha}
          coldStartPrefs={coldStartPrefs}
          onToggleColdStartPref={(cat) =>
            setColdStartPrefs((prev) =>
              prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
            )
          }
          tasteSignals={tasteSignals}
          onSelectProduct={handleSelectProduct}
          onAddToBag={handleAddToBag}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
        />

        <CatalogSection
          products={catalog}
          total={catalogTotal}
          category={category}
          onCategoryChange={(cat) => {
            setCategory(cat)
            setLimit(24)
          }}
          occasion={occasion}
          onOccasionChange={(occ) => {
            setOccasion(occ)
            setLimit(24)
          }}
          maxPrice={maxPrice}
          onMaxPriceChange={(val) => {
            setMaxPrice(val)
            setLimit(24)
          }}
          newOnly={newOnly}
          onNewOnlyChange={(val) => {
            setNewOnly(val)
            setLimit(24)
          }}
          search={search}
          onSearchChange={(val) => {
            setSearch(val)
            setLimit(24)
          }}
          sort={sort}
          onSortChange={setSort}
          hasMore={catalog.length < catalogTotal}
          onLoadMore={() => setLimit((l) => l + 24)}
          onSelectProduct={handleSelectProduct}
          onAddToBag={handleAddToBag}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
        />

        <EngineOverview stats={stats} />
        <HelpSection />
      </main>

      <footer className="border-t border-gray-200/70 bg-white py-8 text-center text-xs text-gray-500">
        ShopGenius · Synthetic Fashion Catalog ({stats?.totalProducts || 224} items · INR ₹) ·
        Hybrid Recommender + Groq <span className="font-semibold text-gray-700">openai/gpt-oss-120b</span>
      </footer>

      {/* Floating AI Stylist Button */}
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-gray-950 px-5 py-3.5 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-gray-800 cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 text-emerald-400" />
        AI Stylist
      </button>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onSelectProduct={handleSelectProduct}
      />

      <ChatbotDrawer
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        activeUser={activeUser}
        sessionIds={sessionIds}
        onAddToBag={handleAddToBag}
        onSelectProduct={handleSelectProduct}
        onTasteAdapted={(q) => {
          setTasteSignals((prev) => [...prev.slice(-4), q])
          fetchRecommendations()
        }}
      />

      <BagDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bag}
        onRemove={(id) => setBag((prev) => prev.filter((i) => i.id !== id))}
        onClear={() => setBag([])}
        onPlaceOrder={handlePlaceOrder}
        onViewOrders={() => setOrdersOpen(true)}
      />

      <OrderHistoryDrawer
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        orders={orders}
        onBuyAgain={(item) => {
          handleAddToBag(item)
          setOrdersOpen(false)
          setBagOpen(true)
        }}
        onSelectProduct={handleSelectProduct}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        items={wishlistItems}
        onRemove={(id) => setWishlistItems((prev) => prev.filter((i) => i.id !== id))}
        onMoveToBag={(item) => {
          handleAddToBag(item)
          setWishlistItems((prev) => prev.filter((i) => i.id !== item.id))
        }}
        onSelectProduct={handleSelectProduct}
      />

      <AuthProfileModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        account={account}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        activePersona={activeUser}
        wishlistCount={wishlistItems.length}
        ordersCount={orders.length}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      {isAdmin && (
        <AdminModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          adminEmail={account.email}
          onCatalogUpdated={() => {
            fetchCatalog()
            fetchRecommendations()
          }}
        />
      )}
    </div>
  )
}
