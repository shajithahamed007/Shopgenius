import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import { HybridRecommender } from './recommender.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ordersFilePath = path.resolve(__dirname, '../data/orders.json')

function readOrders() {
  try {
    if (!fs.existsSync(ordersFilePath)) return []
    const raw = fs.readFileSync(ordersFilePath, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeOrders(orders) {
  fs.writeFileSync(ordersFilePath, JSON.stringify(orders, null, 2))
}

const app = express()
const port = Number(process.env.PORT || 3001)
const groqModel = process.env.GROQ_MODEL || 'openai/gpt-oss-120b'

app.use(cors())
app.use(express.json({ limit: '10mb' }))

const recommender = new HybridRecommender()

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    groqConfigured: Boolean(process.env.GROQ_API_KEY),
    groqModel,
    stats: recommender.getStats(),
  })
})

app.get('/api/users', (_req, res) => {
  res.json({ users: recommender.users })
})

app.get('/api/products', (req, res) => {
  const {
    category,
    occasion,
    search,
    maxPrice,
    newOnly,
    sort = 'popular',
    limit = 48,
    offset = 0,
  } = req.query
  let list = [...recommender.products]

  if (search && String(search).trim()) {
    list = recommender.searchByText(String(search).trim(), 250)
  }
  if (category && category !== 'All') {
    list = list.filter((p) => p.category.toLowerCase() === String(category).toLowerCase())
  }
  if (occasion && occasion !== 'All') {
    list = list.filter((p) => p.occasion.toLowerCase() === String(occasion).toLowerCase())
  }
  if (maxPrice && Number(maxPrice) > 0) {
    list = list.filter((p) => p.price <= Number(maxPrice))
  }
  if (newOnly === 'true') {
    list = list.filter((p) => p.isNewArrival)
  }

  if (!search || !String(search).trim()) {
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price)
    else if (sort === 'newest') list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival))
    else list.sort((a, b) => b.popularityScore - a.popularityScore)
  }

  const start = Number(offset) || 0
  const count = Math.min(Number(limit) || 48, 250)
  res.json({
    total: list.length,
    items: list.slice(start, start + count),
  })
})

const ADMIN_EMAIL = 'shajithahamed2008@gmail.com'

function requireAdmin(req, res, next) {
  const email = String(req.headers['x-admin-email'] || '').trim().toLowerCase()
  if (email !== ADMIN_EMAIL) {
    return res.status(403).json({ error: 'FORBIDDEN', message: 'Admin access required.' })
  }
  next()
}

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const created = recommender.addProduct(req.body || {})
  res.status(201).json({ product: created })
})

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const updated = recommender.updateProduct(req.params.id, req.body || {})
  if (!updated) return res.status(404).json({ error: 'NOT_FOUND' })
  res.json({ product: updated })
})

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const ok = recommender.deleteProduct(req.params.id)
  if (!ok) return res.status(404).json({ error: 'NOT_FOUND' })
  res.json({ ok: true })
})

app.get('/api/products/:id/similar', (req, res) => {
  const similar = recommender.getSimilarProducts(req.params.id, 6)
  res.json({ items: similar })
})

app.get('/api/recommendations', (req, res) => {
  const {
    userId = 'user_cold_start',
    alpha = '0.5',
    limit = '12',
    sessionIds = '',
    prefs = '',
  } = req.query

  const sessionProductIds = String(sessionIds)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const preferredCategories = String(prefs)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const result = recommender.getRecommendations({
    userId: String(userId),
    alpha: Math.min(Math.max(Number(alpha) || 0.5, 0), 1),
    limit: Math.min(Number(limit) || 12, 24),
    sessionProductIds,
    preferredCategories,
  })

  res.json(result)
})

app.post('/api/interactions', (req, res) => {
  const { userId = 'user_cold_start', productId, eventType = 'view' } = req.body || {}
  const weightMap = { view: 1, wishlist: 2, cart: 3, purchase: 5 }
  recommender.recordInteraction(userId, productId, weightMap[eventType] || 1)
  res.json({ ok: true })
})

app.get('/api/orders', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase()
  const orders = readOrders()
  const filtered = email
    ? orders.filter((o) => String(o.accountEmail || '').toLowerCase() === email)
    : orders
  res.json({ orders: filtered })
})

app.post('/api/orders', (req, res) => {
  const {
    accountEmail = '',
    accountName = 'Shopper',
    userId = 'user_cold_start',
    items = [],
    total = 0,
    paymentMethod = 'UPI',
    paymentDetail = '',
  } = req.body || {}

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'EMPTY_ORDER', message: 'Order must contain at least one item.' })
  }

  const order = {
    id: `ORD-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    accountEmail: String(accountEmail).trim().toLowerCase(),
    accountName: String(accountName || 'Shopper'),
    userId: String(userId || 'user_cold_start'),
    status: 'Confirmed',
    paymentMethod: String(paymentMethod || 'UPI'),
    paymentDetail: String(paymentDetail || ''),
    total: Number(total) || 0,
    items: items.map((item) => ({
      id: item.id,
      title: item.title,
      brand: item.brand,
      category: item.category,
      price: Number(item.price) || 0,
      qty: Number(item.qty) || 1,
      image: item.image,
    })),
  }

  const orders = readOrders()
  orders.unshift(order)
  writeOrders(orders)

  for (const item of order.items) {
    if (item.id) {
      recommender.recordInteraction(order.userId, item.id, 5)
    }
  }

  res.status(201).json({ order })
})

app.post('/api/taste-signal', (req, res) => {
  const { userId = 'user_cold_start', query = '' } = req.body || {}
  const matchedIds = recommender.recordTextTaste(userId, query)
  res.json({ ok: true, matchedIds })
})

app.post('/api/chat', async (req, res) => {
  const {
    messages = [],
    userId = 'user_cold_start',
    sessionIds = [],
  } = req.body || {}

  const apiKey = process.env.GROQ_API_KEY || req.headers['x-groq-api-key']
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content || ''

  // Adapt shopper's fashion taste from their AI Stylist question
  if (lastUserMsg.trim()) {
    recommender.recordTextTaste(userId, lastUserMsg)
  }

  // Ground the LLM with relevant catalog items + personalized hybrid picks
  const searchMatches = recommender.searchByText(lastUserMsg, 6)
  const hybridPicks = recommender.getRecommendations({
    userId,
    alpha: 0.55,
    limit: 4,
    sessionProductIds: sessionIds,
  }).items

  const seenIds = new Set()
  const contextProducts = []
  for (const p of [...searchMatches, ...hybridPicks]) {
    if (!seenIds.has(p.id)) {
      seenIds.add(p.id)
      contextProducts.push(p)
    }
  }

  const activeUser = recommender.users.find((u) => u.id === userId)

  if (!apiKey) {
    return res.status(400).json({
      error: 'GROQ_API_KEY_MISSING',
      message:
        'Groq API key is not configured. Add GROQ_API_KEY in .env or enter it in the AI Settings (gear icon) to chat with openai/gpt-oss-120b.',
      suggestedProducts: contextProducts.slice(0, 3),
    })
  }

  const catalogContext = contextProducts
    .slice(0, 8)
    .map(
      (p) =>
        `- [${p.id}] ${p.title} by ${p.brand} (₹${p.price.toLocaleString('en-IN')}) | ${p.category}/${p.subcategory} | Color: ${p.color} | Fabric: ${p.fabric} | Occasion: ${p.occasion} | Rating: ${p.rating}`
    )
    .join('\n')

function cleanReplyText(text) {
  return String(text || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\|?[-:]{3,}\|?/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '• ')
    .replace(/\|/g, ' · ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

  const systemPrompt = `You are ShopGenius AI, an expert fashion stylist and conversational shopping assistant for an online fashion store.
Active Shopper Profile: ${activeUser ? `${activeUser.name} (${activeUser.description})` : 'New Visitor (Cold Start)'}

Relevant Catalog Products Retrieved via Hybrid Recommender:
${catalogContext}

Instructions:
- Help the shopper find outfits, explain why pieces suit their occasion/style, and suggest complementary items to increase basket value naturally.
- Always reference specific product names, IDs (e.g. [SG-014]), and INR (₹) prices from the retrieved catalog above. Never invent products or prices.
- Output clean plain text ONLY. Do NOT use Markdown tables, pipes (|), **, *, #, ---, or HTML tags like <br>. Write short, warm, readable paragraphs or simple numbered lines.`

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: groqModel,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.slice(-10).map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: String(m.content || ''),
          })),
        ],
        temperature: 0.6,
        max_tokens: 700,
      }),
    })

    const data = await groqRes.json()
    if (!groqRes.ok) {
      return res.status(groqRes.status).json({
        error: 'GROQ_API_ERROR',
        message: data?.error?.message || 'Groq API request failed.',
        suggestedProducts: contextProducts.slice(0, 3),
      })
    }

    const rawReply = data?.choices?.[0]?.message?.content || 'Here are my top recommendations for you.'
    const reply = cleanReplyText(rawReply)
    // Extract any product IDs mentioned in the reply, or fall back to top 3 matches
    const mentionedIds = [...reply.matchAll(/SG-\d{3}/g)].map((m) => m[0])
    const matchedProducts =
      mentionedIds.length > 0
        ? contextProducts.filter((p) => mentionedIds.includes(p.id)).slice(0, 4)
        : contextProducts.slice(0, 3)

    res.json({
      reply,
      model: groqModel,
      suggestedProducts: matchedProducts,
    })
  } catch (err) {
    res.status(500).json({
      error: 'NETWORK_ERROR',
      message: err.message || 'Failed to reach Groq API.',
      suggestedProducts: contextProducts.slice(0, 3),
    })
  }
})

app.listen(port, () => {
  console.log(`ShopGenius API running on http://localhost:${port} (model: ${groqModel})`)
})
