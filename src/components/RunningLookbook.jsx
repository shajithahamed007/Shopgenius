export default function RunningLookbook({ items, onSelectProduct }) {
  if (!items || items.length === 0) return null
  const strip = items.slice(0, 12)
  const doubled = [...strip, ...strip]

  return (
    <section className="overflow-hidden border-y border-gray-200/70 bg-white py-6">
      <div className="mx-auto mb-4 max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">
          Live Lookbook · Running Runway Feed
        </span>
        <span className="text-[11px] text-gray-400">Hover to pause · Click any piece</span>
      </div>

      <div className="animate-marquee gap-4 px-4">
        {doubled.map((item, idx) => (
          <button
            key={`${item.id}-${idx}`}
            type="button"
            onClick={() => onSelectProduct(item)}
            className="group relative h-52 w-40 shrink-0 overflow-hidden rounded-2xl border border-gray-200/80 bg-gray-100 shadow-2xs transition hover:scale-[1.03] cursor-pointer"
          >
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3 text-left">
              <p className="truncate text-[11px] font-semibold text-white">{item.title}</p>
              <p className="text-[10px] text-white/85">₹{item.price.toLocaleString('en-IN')}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}
