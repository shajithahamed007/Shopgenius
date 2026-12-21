import { ArrowRight, Sparkles } from 'lucide-react'

const CARD_TRANSFORMS = [
  '-rotate-12 translate-y-6 scale-90 z-10',
  '-rotate-6 translate-y-2 scale-95 z-20',
  '-rotate-2 -translate-y-1 scale-100 z-30',
  'rotate-0 -translate-y-3 scale-105 z-40',
  'rotate-2 -translate-y-1 scale-100 z-30',
  'rotate-6 translate-y-2 scale-95 z-20',
  'rotate-12 translate-y-6 scale-90 z-10',
]

export default function HeroShowcase({ featuredItems, onSelectProduct, onOpenChat }) {
  const cards = featuredItems.slice(0, 7)

  return (
    <section id="top" className="relative overflow-hidden hero-glow pt-14 pb-20 sm:pt-20 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        {/* Subtle model badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gray-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-gray-600 shadow-2xs">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Hybrid AI Recommender · Groq <span className="font-semibold text-gray-900">gpt-oss-120b</span>
        </div>

        {/* Editorial Headline matching reference */}
        <h1 className="font-display mx-auto max-w-2xl text-4xl font-bold tracking-tight text-gray-950 sm:text-6xl sm:leading-[1.06]">
          A place where style finds you first.
        </h1>

        {/* Fanned Card Showcase with Floating Pill Tags */}
        <div className="relative mx-auto mt-12 mb-10 flex max-w-4xl items-center justify-center py-6">
          {/* Floating Left Badge */}
          <div className="pointer-events-none absolute -top-2 left-6 sm:left-24 z-50 rounded-full bg-blue-600 px-3.5 py-1 text-xs font-semibold text-white shadow-lg -rotate-3">
            @ForYou · 96%
          </div>

          {/* Floating Right Badge */}
          <div className="pointer-events-none absolute -top-1 right-6 sm:right-24 z-50 rounded-full bg-emerald-500 px-3.5 py-1 text-xs font-semibold text-white shadow-lg rotate-3">
            @AIStylist
          </div>

          <div className="flex items-center justify-center -space-x-6 sm:-space-x-8">
            {cards.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className={`group relative h-36 w-28 sm:h-48 sm:w-36 overflow-hidden rounded-2xl border-2 border-white bg-gray-100 shadow-xl transition-all duration-300 hover:-translate-y-4 hover:scale-110 hover:z-50 cursor-pointer ${CARD_TRANSFORMS[idx] || ''}`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-2.5 text-left opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <p className="truncate text-[11px] font-semibold text-white">{item.title}</p>
                  <p className="text-[10px] text-white/80">₹{item.price.toLocaleString('en-IN')}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Clean Subtitle & CTAs */}
        <p className="mx-auto max-w-xl text-sm text-gray-500 sm:text-base">
          ShopGenius blends TF-IDF content embeddings, collaborative filtering, and a conversational
          AI stylist to turn 220+ pieces into your personal wardrobe.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-2 rounded-full bg-gray-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-gray-800 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-emerald-400" />
            Ask AI Stylist
          </button>
          <a
            href="#for-you"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-medium text-gray-700 transition hover:text-gray-950"
          >
            Explore recommendations
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
