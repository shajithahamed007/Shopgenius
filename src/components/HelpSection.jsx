import { HelpCircle, Sparkles, CreditCard, Heart, ShieldCheck } from 'lucide-react'

const HELP_ITEMS = [
  {
    icon: Sparkles,
    title: 'How does my taste update automatically?',
    desc: 'Every search query in the catalog, question you ask the AI Stylist, product click, wishlist, or bag addition updates your TF-IDF taste profile and refreshes "Curated For You" in real time.',
  },
  {
    icon: CreditCard,
    title: 'What payment options are supported?',
    desc: 'In the Bag drawer, you can test dummy checkout with UPI (GPay/PhonePe/Paytm), Netbanking (HDFC, ICICI, SBI, Axis, Kotak), or Cash on Delivery (COD) in INR (₹).',
  },
  {
    icon: Heart,
    title: 'How do Wishlist & Filters work?',
    desc: 'Click the heart icon on any product card to save it to your Wishlist drawer. Use the Catalog bar to filter by Category, Occasion, Max Price, or New Arrivals.',
  },
  {
    icon: ShieldCheck,
    title: 'How do Admins edit products & photos?',
    desc: 'Sign in with the admin email (shajithahamed2008@gmail.com) to unlock the Admin button in the navbar. You can add new items, update prices, or upload new product photos.',
  },
]

export default function HelpSection() {
  return (
    <section id="help" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-gray-200/80 bg-white p-6 sm:p-10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <HelpCircle className="h-4 w-4 text-emerald-600" />
          Help &amp; Guide
        </div>
        <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
          Frequently Asked Questions
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {HELP_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 bg-[#FAFAFB] p-5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-gray-900 shadow-2xs">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-gray-950">{item.title}</h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-gray-600">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
