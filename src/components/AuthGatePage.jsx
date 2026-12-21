import { useState } from 'react'
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react'

export default function AuthGatePage({ onAuthenticated }) {
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [greetingUser, setGreetingUser] = useState(null)

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    const storedUsers = JSON.parse(localStorage.getItem('shopgenius_registered_users') || '{}')

    let userObj
    if (mode === 'signup') {
      const cleanName = name.trim() || cleanEmail.split('@')[0]
      userObj = { name: cleanName, email: cleanEmail, isNew: true }
      storedUsers[cleanEmail] = { name: cleanName, email: cleanEmail, password }
      localStorage.setItem('shopgenius_registered_users', JSON.stringify(storedUsers))
    } else {
      const existing = storedUsers[cleanEmail]
      const cleanName = existing?.name || name.trim() || cleanEmail.split('@')[0]
      userObj = { name: cleanName, email: cleanEmail, isNew: false }
    }

    setGreetingUser(userObj)
    setTimeout(() => {
      onAuthenticated({ name: userObj.name, email: userObj.email })
    }, 1400)
  }

  if (greetingUser) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAFAFB] px-4 text-center hero-glow animate-fade-in">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="font-display mt-6 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
          {greetingUser.isNew ? `Welcome to ShopGenius, ${greetingUser.name}!` : `Welcome back, ${greetingUser.name}!`}
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Curating your personalised fashion feed &amp; AI stylist...
        </p>
        <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-gray-200">
          <div className="h-full w-full origin-left animate-[pulse_1.2s_ease-in-out_infinite] bg-gray-950" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAFAFB] px-4 py-12 hero-glow">
      <div className="w-full max-w-md rounded-3xl border border-gray-200/80 bg-white p-8 shadow-xl">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-gray-950">
            ShopGenius
          </span>
        </div>

        <h1 className="font-display mt-6 text-center text-2xl font-bold text-gray-950">
          {mode === 'signin' ? 'Sign in to your wardrobe' : 'Create your ShopGenius account'}
        </h1>
        <p className="mt-1.5 text-center text-xs text-gray-500">
          Personalised AI recommendations &amp; Groq-powered styling
        </p>

        {/* Toggle */}
        <div className="mt-6 grid grid-cols-2 rounded-full border border-gray-200 bg-[#FAFAFB] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signin')
              setError('')
            }}
            className={`rounded-full py-2 transition cursor-pointer ${
              mode === 'signin' ? 'bg-gray-950 text-white shadow-2xs' : 'text-gray-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
            }}
            className={`rounded-full py-2 transition cursor-pointer ${
              mode === 'signup' ? 'bg-gray-950 text-white shadow-2xs' : 'text-gray-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-gray-700">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Shajith Ahamed"
                className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
              />
            </div>
          )}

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

          <div>
            <label className="block text-xs font-semibold text-gray-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-[#FAFAFB] px-3.5 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <button
            type="submit"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gray-950 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 cursor-pointer"
          >
            {mode === 'signin' ? 'Sign In & Enter' : 'Create Account & Enter'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
