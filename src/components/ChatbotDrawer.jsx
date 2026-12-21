import { useState, useRef, useEffect } from 'react'
import { X, Send, Sparkles, Plus } from 'lucide-react'

const QUICK_PROMPTS = [
  'Build me a minimalist workwear outfit under ₹5,000',
  'I need a breathable linen outfit for a resort weekend',
  'Recommend streetwear sneakers & matching outerwear',
  'Show me new cold-start arrivals',
]

export default function ChatbotDrawer({
  open,
  onClose,
  activeUser,
  sessionIds,
  onAddToBag,
  onSelectProduct,
  onTasteAdapted,
}) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi! I’m ShopGenius AI, powered by Groq (`openai/gpt-oss-120b`). Tell me the occasion, fabric, or budget you have in mind and I’ll curate pieces from our catalog.',
      products: [],
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  if (!open) return null

  async function sendMessage(text) {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    const nextMessages = [...messages, { role: 'user', content: trimmed }]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          userId: activeUser?.id || 'user_cold_start',
          sessionIds,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.message || 'Unable to reach Groq API.',
            isError: true,
            products: data.suggestedProducts || [],
          },
        ])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.reply,
            model: data.model,
            products: data.suggestedProducts || [],
          },
        ])
      }
      if (onTasteAdapted) onTasteAdapted(trimmed)
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Network error contacting the ShopGenius API server.',
          isError: true,
          products: [],
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/25 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-950 text-white">
              <Sparkles className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-gray-950">ShopGenius AI Stylist</h3>
              <p className="text-[11px] text-gray-500">
                Groq · <span className="font-medium text-gray-700">openai/gpt-oss-120b</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-[#FAFAFB] p-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-gray-950 text-white'
                    : msg.isError
                      ? 'border border-amber-200 bg-amber-50 text-amber-900'
                      : 'border border-gray-200/80 bg-white text-gray-800 shadow-2xs'
                }`}
              >
                {msg.content}
              </div>

              {/* Embedded Recommended Product Cards */}
              {msg.products && msg.products.length > 0 && (
                <div className="mt-2.5 flex w-full gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {msg.products.map((p) => (
                    <div
                      key={p.id}
                      className="w-44 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p)}
                        className="block h-28 w-full overflow-hidden bg-gray-100 cursor-pointer"
                      >
                        <img src={p.image} alt={p.title} className="h-full w-full object-cover" />
                      </button>
                      <div className="p-2.5">
                        <p className="truncate text-xs font-semibold text-gray-900">{p.title}</p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-950">₹{p.price.toLocaleString('en-IN')}</span>
                          <button
                            type="button"
                            onClick={() => onAddToBag(p)}
                            className="inline-flex items-center gap-0.5 rounded-full bg-gray-950 px-2 py-0.5 text-[10px] font-semibold text-white cursor-pointer"
                          >
                            <Plus className="h-2.5 w-2.5" /> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-2xl border border-gray-200/80 bg-white px-4 py-3 text-xs text-gray-500 shadow-2xs">
                Styling with <span className="font-semibold">openai/gpt-oss-120b</span>...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-gray-100 bg-white px-4 py-2.5 no-scrollbar">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="shrink-0 rounded-full border border-gray-200 bg-[#FAFAFB] px-3 py-1 text-[11px] font-medium text-gray-600 transition hover:border-gray-300 hover:text-gray-950 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendMessage(input)
          }}
          className="flex items-center gap-2 border-t border-gray-100 bg-white p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for outfits, fabrics, or budgets..."
            className="h-10 flex-1 rounded-full border border-gray-200 bg-[#FAFAFB] px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-950 text-white transition hover:bg-gray-800 disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
