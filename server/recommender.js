import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(__dirname, '../data')

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'in', 'on', 'with', 'by', 'from', 'to', 'of', 'is', 'this', 'that', 'it',
])

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
}

function dotSparse(vecA, vecB) {
  if (!vecA || !vecB) return 0
  let sum = 0
  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA]
  for (const [term, val] of smaller.entries()) {
    const other = larger.get(term)
    if (other) sum += val * other
  }
  return sum
}

function normalizeSparse(vec) {
  let normSq = 0
  for (const v of vec.values()) normSq += v * v
  const norm = Math.sqrt(normSq)
  if (norm === 0) return vec
  for (const [k, v] of vec.entries()) vec.set(k, v / norm)
  return vec
}

export class HybridRecommender {
  constructor() {
    this.products = JSON.parse(fs.readFileSync(path.join(dataDir, 'products.json'), 'utf8'))
    this.users = JSON.parse(fs.readFileSync(path.join(dataDir, 'users.json'), 'utf8'))
    this.interactions = JSON.parse(fs.readFileSync(path.join(dataDir, 'interactions.json'), 'utf8'))

    this.productMap = new Map(this.products.map((p) => [p.id, p]))
    this.idf = new Map()
    this.tfidfVectors = new Map()
    this.userInteractions = new Map()
    this.userVectors = new Map()
    this.userMap = new Map(this.users.map((u) => [u.id, u]))
    this.itemUserWeights = new Map()

    this.#buildContentEmbeddings()
    this.#buildInteractionIndex()
  }

  #buildContentEmbeddings() {
    const docFreq = new Map()
    const tokenizedDocs = new Map()

    for (const p of this.products) {
      // Weight title, category, styleTags, and fabric higher by repeating them
      const text = [
        p.title,
        p.title,
        p.category,
        p.subcategory,
        p.color,
        p.fabric,
        p.occasion,
        p.brand,
        ...(p.styleTags || []),
        ...(p.styleTags || []),
        p.description,
      ].join(' ')

      const tokens = tokenize(text)
      tokenizedDocs.set(p.id, tokens)

      const seen = new Set(tokens)
      for (const term of seen) {
        docFreq.set(term, (docFreq.get(term) || 0) + 1)
      }
    }

    const N = this.products.length
    for (const [term, df] of docFreq.entries()) {
      this.idf.set(term, Math.log((N + 1) / (df + 1)) + 1)
    }

    for (const p of this.products) {
      const tokens = tokenizedDocs.get(p.id)
      const tf = new Map()
      for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1)

      const vec = new Map()
      for (const [term, count] of tf.entries()) {
        const weight = (1 + Math.log(count)) * (this.idf.get(term) || 1)
        vec.set(term, weight)
      }
      this.tfidfVectors.set(p.id, normalizeSparse(vec))
    }
  }

  #buildInteractionIndex() {
    for (const inter of this.interactions) {
      if (!this.userInteractions.has(inter.userId)) {
        this.userInteractions.set(inter.userId, new Map())
      }
      const uMap = this.userInteractions.get(inter.userId)
      uMap.set(inter.productId, (uMap.get(inter.productId) || 0) + inter.weight)

      if (!this.itemUserWeights.has(inter.productId)) {
        this.itemUserWeights.set(inter.productId, new Map())
      }
      const iMap = this.itemUserWeights.get(inter.productId)
      iMap.set(inter.userId, (iMap.get(inter.userId) || 0) + inter.weight)
    }

    // Normalize item-user vectors for fast item-item collaborative cosine similarity
    for (const [pid, vec] of this.itemUserWeights.entries()) {
      this.itemUserWeights.set(pid, normalizeSparse(vec))
    }

    // Build normalized user-item vectors for User-User Collaborative Filtering
    for (const [uid, uMap] of this.userInteractions.entries()) {
      this.userVectors.set(uid, normalizeSparse(new Map(uMap)))
    }
  }

  recordInteraction(userId, productId, weight = 2) {
    if (!this.productMap.has(productId)) return
    if (!this.userInteractions.has(userId)) {
      this.userInteractions.set(userId, new Map())
    }
    const uMap = this.userInteractions.get(userId)
    uMap.set(productId, (uMap.get(productId) || 0) + weight)
    this.userVectors.set(userId, normalizeSparse(new Map(uMap)))

    if (!this.itemUserWeights.has(productId)) {
      this.itemUserWeights.set(productId, new Map())
    }
    const iMap = this.itemUserWeights.get(productId)
    iMap.set(userId, (iMap.get(userId) || 0) + weight)
    this.itemUserWeights.set(productId, normalizeSparse(new Map(iMap)))
  }

  recordTextTaste(userId, queryText) {
    const clean = String(queryText || '').trim()
    if (clean.length < 2) return []
    const matches = this.searchByText(clean, 3)
    for (const p of matches) {
      this.recordInteraction(userId, p.id, 1.5)
    }
    return matches.map((m) => m.id)
  }

  getSimilarProducts(productId, limit = 6) {
    const targetVec = this.tfidfVectors.get(productId)
    if (!targetVec) return []

    return this.products
      .filter((p) => p.id !== productId)
      .map((p) => {
        const sim = dotSparse(targetVec, this.tfidfVectors.get(p.id))
        return {
          ...p,
          similarity: Number(sim.toFixed(3)),
          reason: `Content match (${Math.round(sim * 100)}%) · ${p.fabric} & ${p.occasion}`,
        }
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
  }

  searchByText(query, limit = 8) {
    const tokens = tokenize(query)
    if (tokens.length === 0) {
      return this.products.slice(0, limit)
    }

    const qVec = new Map()
    for (const t of tokens) {
      if (this.idf.has(t)) {
        qVec.set(t, (qVec.get(t) || 0) + this.idf.get(t))
      }
    }
    normalizeSparse(qVec)

    // Extract optional price cap like "under ₹3000" or "below Rs 5,000"
    const priceMatch = query.match(/(?:under|below|less than|<)\s*(?:₹|rs\.?|inr|\$)?\s*([\d,]+)/i)
    const maxPrice = priceMatch ? Number(priceMatch[1].replace(/,/g, '')) : null

    return this.products
      .filter((p) => (maxPrice ? p.price <= maxPrice : true))
      .map((p) => {
        const vecSim = dotSparse(qVec, this.tfidfVectors.get(p.id))
        const haystack = `${p.title} ${p.category} ${p.subcategory} ${p.color} ${p.occasion} ${p.fabric}`.toLowerCase()
        const exactHits = tokens.filter((t) => haystack.includes(t)).length
        const score = vecSim * 0.7 + (exactHits / tokens.length) * 0.3
        return { product: p, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.product)
  }

  getRecommendations({
    userId = 'user_cold_start',
    alpha = 0.5,
    limit = 12,
    sessionProductIds = [],
    preferredCategories = [],
  } = {}) {
    const historyMap = new Map(this.userInteractions.get(userId) || [])
    for (const pid of sessionProductIds) {
      if (this.productMap.has(pid)) {
        historyMap.set(pid, (historyMap.get(pid) || 0) + 2)
      }
    }

    const isColdStartUser = historyMap.size === 0

    // Cold-start new user with 0 history and 0 session clicks
    if (isColdStartUser) {
      const scored = this.products.map((p) => {
        const popNorm = p.popularityScore / 100
        const prefBoost = preferredCategories.includes(p.category) ? 0.35 : 0
        const newProductBoost = p.isNewArrival ? 0.22 : 0
        const score = popNorm * 0.65 + prefBoost + newProductBoost
        return {
          ...p,
          scores: {
            hybrid: Number(Math.min(score, 0.99).toFixed(2)),
            content: Number((prefBoost > 0 ? 0.85 : 0.45).toFixed(2)),
            collaborative: Number(popNorm.toFixed(2)),
            coldStartBoost: Number((newProductBoost + 0.15).toFixed(2)),
          },
          reason: p.isNewArrival
            ? 'Cold-Start New Arrival · Content Exploration'
            : preferredCategories.includes(p.category)
              ? `Onboarding Pick · Popular in ${p.category}`
              : `Cold-Start Trending · Top Rated in ${p.category}`,
        }
      })

      // Diversity-aware selection across categories
      scored.sort((a, b) => b.scores.hybrid - a.scores.hybrid)
      const picked = []
      const categoryCounts = new Map()
      for (const item of scored) {
        const count = categoryCounts.get(item.category) || 0
        if (count < 3) {
          picked.push(item)
          categoryCounts.set(item.category, count + 1)
        }
        if (picked.length >= limit) break
      }
      return {
        mode: 'cold_start_popularity_diversity',
        userId,
        alpha,
        items: picked,
      }
    }

    // Build user content centroid vector from their interacted items
    const userCentroid = new Map()
    let totalWeight = 0
    for (const [pid, weight] of historyMap.entries()) {
      const vec = this.tfidfVectors.get(pid)
      if (!vec) continue
      totalWeight += weight
      for (const [term, val] of vec.entries()) {
        userCentroid.set(term, (userCentroid.get(term) || 0) + val * weight)
      }
    }
    normalizeSparse(userCentroid)

    const interactedIds = new Set(historyMap.keys())
    const candidates = this.products.filter((p) => !interactedIds.has(p.id))

    // User-User Collaborative Filtering: find peers with similar interests
    const activeUserVec = normalizeSparse(new Map(historyMap))
    const peerScores = new Map()
    const topPeerForItem = new Map()

    for (const [otherUid, otherVec] of this.userVectors.entries()) {
      if (otherUid === userId) continue
      const sim = dotSparse(activeUserVec, otherVec)
      if (sim < 0.08) continue

      const otherHistory = this.userInteractions.get(otherUid)
      if (!otherHistory) continue
      const peerLabel = this.userMap.get(otherUid)?.name?.split('·')[0].trim() || 'Similar shopper'

      for (const [pid, w] of otherHistory.entries()) {
        if (interactedIds.has(pid)) continue
        const contrib = sim * Math.min(w / 5, 1)
        peerScores.set(pid, (peerScores.get(pid) || 0) + contrib)

        const prevBest = topPeerForItem.get(pid)
        if (!prevBest || sim > prevBest.sim) {
          topPeerForItem.set(pid, { peerLabel, sim })
        }
      }
    }

    const scored = candidates.map((p) => {
      // 1. Content-Based Score (TF-IDF cosine similarity)
      const contentRaw = dotSparse(userCentroid, this.tfidfVectors.get(p.id))
      const contentScore = Math.min(contentRaw * 1.85, 1)

      // 2. Collaborative Filtering Score (Item-Item + User-User Peer Similarity)
      let collabNumerator = 0
      const targetItemVec = this.itemUserWeights.get(p.id)
      if (targetItemVec && totalWeight > 0) {
        for (const [histPid, uWeight] of historyMap.entries()) {
          const histItemVec = this.itemUserWeights.get(histPid)
          if (histItemVec) {
            collabNumerator += dotSparse(targetItemVec, histItemVec) * uWeight
          }
        }
      }
      const itemItemCollab = Math.min((collabNumerator / Math.max(totalWeight, 1)) * 2.6, 1)
      const peerCollab = Math.min((peerScores.get(p.id) || 0) * 1.1, 1)
      const collabScore = Math.max(itemItemCollab, peerCollab)

      // 3. Cold-Start New Product Boost (if item has 0 interactions, use content + exploration)
      const coldStartBoost = p.isNewArrival ? 0.12 : 0
      const effectiveAlpha = p.isNewArrival ? Math.max(alpha, 0.85) : alpha
      const hybridScore = Math.min(
        effectiveAlpha * contentScore + (1 - effectiveAlpha) * collabScore + coldStartBoost,
        0.99
      )

      const peerInfo = topPeerForItem.get(p.id)
      let reason = 'Balanced Hybrid Match'
      if (p.isNewArrival) {
        reason = `New Arrival (Cold-Start) · ${Math.round(contentScore * 100)}% Content Match`
      } else if (peerInfo && peerCollab >= itemItemCollab && peerCollab >= 0.25) {
        reason = `Liked by ${peerInfo.peerLabel} (${Math.round(peerInfo.sim * 100)}% similar taste)`
      } else if (contentScore >= collabScore + 0.1) {
        reason = `Content Match · ${p.fabric} & ${p.occasion}`
      } else if (collabScore > contentScore + 0.05) {
        reason = `Collaborative · Liked by similar shoppers`
      }

      return {
        ...p,
        scores: {
          hybrid: Number(hybridScore.toFixed(2)),
          content: Number(contentScore.toFixed(2)),
          collaborative: Number(collabScore.toFixed(2)),
          coldStartBoost: Number(coldStartBoost.toFixed(2)),
        },
        reason,
      }
    })

    scored.sort((a, b) => b.scores.hybrid - a.scores.hybrid)
    return {
      mode: sessionProductIds.length > 0 && !this.userInteractions.has(userId)
        ? 'session_content_hybrid'
        : 'full_hybrid',
      userId,
      alpha,
      items: scored.slice(0, limit),
    }
  }

  getStats() {
    const categories = {}
    for (const p of this.products) {
      categories[p.category] = (categories[p.category] || 0) + 1
    }
    return {
      totalProducts: this.products.length,
      coldStartProducts: this.products.filter((p) => p.isNewArrival).length,
      totalInteractions: this.interactions.length,
      vocabularySize: this.idf.size,
      categories,
      seed: 42,
      model: 'TF-IDF Content + Item-Item Collaborative Hybrid',
    }
  }

  #saveProducts() {
    fs.writeFileSync(path.join(dataDir, 'products.json'), JSON.stringify(this.products, null, 2))
    this.productMap = new Map(this.products.map((p) => [p.id, p]))
    this.idf.clear()
    this.tfidfVectors.clear()
    this.#buildContentEmbeddings()
  }

  addProduct(payload) {
    const nextNum = this.products.length + 1
    const product = {
      id: `SG-${String(nextNum).padStart(3, '0')}`,
      title: String(payload.title || 'Untitled Piece').trim(),
      brand: String(payload.brand || 'Atelier Nord').trim(),
      category: String(payload.category || 'Tops'),
      subcategory: String(payload.subcategory || 'Shirts'),
      price: Number(payload.price) || 2999,
      originalPrice: payload.originalPrice ? Number(payload.originalPrice) : null,
      color: String(payload.color || 'Obsidian'),
      colorHex: String(payload.colorHex || '#18181B'),
      fabric: String(payload.fabric || 'Organic Cotton'),
      occasion: String(payload.occasion || 'Weekend'),
      styleTags: Array.isArray(payload.styleTags)
        ? payload.styleTags
        : ['minimalist', String(payload.occasion || 'weekend').toLowerCase()],
      rating: Number(payload.rating) || 4.7,
      reviewCount: Number(payload.reviewCount) || 0,
      popularityScore: Number(payload.popularityScore) || 75,
      isNewArrival: payload.isNewArrival !== undefined ? Boolean(payload.isNewArrival) : true,
      image:
        payload.image ||
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
      description: String(
        payload.description || 'Curated modern piece added via ShopGenius Admin.'
      ),
    }
    this.products.unshift(product)
    this.#saveProducts()
    return product
  }

  updateProduct(id, updates) {
    const idx = this.products.findIndex((p) => p.id === id)
    if (idx === -1) return null
    const current = this.products[idx]
    const updated = {
      ...current,
      ...(updates.title !== undefined ? { title: String(updates.title) } : {}),
      ...(updates.brand !== undefined ? { brand: String(updates.brand) } : {}),
      ...(updates.category !== undefined ? { category: String(updates.category) } : {}),
      ...(updates.occasion !== undefined ? { occasion: String(updates.occasion) } : {}),
      ...(updates.fabric !== undefined ? { fabric: String(updates.fabric) } : {}),
      ...(updates.price !== undefined ? { price: Number(updates.price) } : {}),
      ...(updates.originalPrice !== undefined
        ? { originalPrice: updates.originalPrice ? Number(updates.originalPrice) : null }
        : {}),
      ...(updates.isNewArrival !== undefined
        ? { isNewArrival: Boolean(updates.isNewArrival) }
        : {}),
      ...(updates.description !== undefined ? { description: String(updates.description) } : {}),
      ...(updates.image !== undefined ? { image: String(updates.image) } : {}),
    }
    this.products[idx] = updated
    this.#saveProducts()
    return updated
  }

  deleteProduct(id) {
    const idx = this.products.findIndex((p) => p.id === id)
    if (idx === -1) return false
    this.products.splice(idx, 1)
    this.#saveProducts()
    return true
  }
}
