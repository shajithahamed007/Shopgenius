import { Cpu, Layers, Snowflake, MessageSquare } from 'lucide-react'

export default function EngineOverview({ stats }) {
  const cards = [
    {
      icon: Layers,
      title: 'Content-Based (TF-IDF)',
      desc: `Vectorizes title, fabric, color, occasion, and style tags across ${stats?.vocabularySize || 200}+ vocabulary terms using cosine similarity.`,
    },
    {
      icon: Cpu,
      title: 'Collaborative Filtering',
      desc: `Item-item cosine similarity over ${stats?.totalInteractions || 1120} weighted shopper interactions (views, wishlists, carts, purchases).`,
    },
    {
      icon: Snowflake,
      title: 'Cold-Start Strategy',
      desc: `New users start with diversity-aware popularity + quick category onboarding; ${stats?.coldStartProducts || 18} new arrivals get immediate content matching.`,
    },
    {
      icon: MessageSquare,
      title: 'Groq gpt-oss-120b RAG',
      desc: 'Retrieves top hybrid & semantic matches per query and grounds OpenAI GPT-OSS 120B via Groq for zero-hallucination styling.',
    },
  ]

  return (
    <section id="ai-engine" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-10">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Reproducible Architecture · Seed {stats?.seed || 42}
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
            How ShopGenius Recommends
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Built on {stats?.totalProducts || 224} synthetic fashion products to solve bounce rate,
            discovery, and cold-start challenges.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <div
                key={c.title}
                className="rounded-2xl border border-gray-100 bg-[#FAFAFB] p-5 transition hover:border-gray-200"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-gray-900 shadow-2xs">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="font-display mt-4 text-sm font-bold text-gray-950">{c.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{c.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Business Goals, Target Shoppers & Categories */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#FAFAFB] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Target Shoppers
            </span>
            <p className="mt-1 text-xs leading-relaxed text-gray-700">
              First-time cold-start visitors, minimalist workwear buyers, streetwear/sneaker
              enthusiasts, and resort/weekend shoppers.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAFAFB] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Product Categories (6)
            </span>
            <p className="mt-1 text-xs leading-relaxed text-gray-700">
              Tops, Outerwear, Dresses, Bottoms, Footwear, and Accessories across {stats?.totalProducts || 224} curated SKUs in INR (₹).
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAFAFB] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Business Goals
            </span>
            <p className="mt-1 text-xs leading-relaxed text-gray-700">
              Increase <strong>conversion</strong> via zero-friction discovery, grow{' '}
              <strong>basket size</strong> with AI outfit pairing, and boost{' '}
              <strong>retention</strong> with personalised feeds.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
