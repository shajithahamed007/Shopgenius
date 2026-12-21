import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(__dirname, '../data')

// Deterministic PRNG (Mulberry32) for reproducibility (seed = 42)
function createRng(seed = 42) {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rng = createRng(42)
const pick = (arr) => arr[Math.floor(rng() * arr.length)]
const randInt = (min, max) => Math.floor(rng() * (max - min + 1)) + min

const BRANDS = [
  'Atelier Nord',
  'Kuro Studio',
  'Verve Collective',
  'Sola',
  'Monolith',
  'Aether Wear',
  'Ciel & Co',
  'Rove',
]

const COLORS = [
  { name: 'Ivory', hex: '#F5F2EB' },
  { name: 'Obsidian', hex: '#18181B' },
  { name: 'Sage', hex: '#7D917B' },
  { name: 'Terracotta', hex: '#C26D53' },
  { name: 'Navy', hex: '#1E293B' },
  { name: 'Camel', hex: '#C19A6B' },
  { name: 'Slate', hex: '#64748B' },
  { name: 'Rose', hex: '#D49A9A' },
]

const TEMPLATES = [
  {
    category: 'Tops',
    subcategory: 'Shirts',
    adjectives: ['Relaxed', 'Boxy', 'Tailored', 'Crisp', 'Oversized', 'Draped'],
    nouns: ['Camp-Collar Shirt', 'Poplin Button-Down', 'Oxford Shirt', 'Utility Overshirt'],
    fabrics: ['Organic Linen', 'Crisp Cotton Poplin', 'Japanese Chambray', 'Tencel Lyocell'],
    occasions: ['Workwear', 'Weekend', 'Resort'],
    styles: ['minimalist', 'breathable', 'tailored', 'smart-casual'],
    priceRange: [2799, 5999],
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Tops',
    subcategory: 'Knitwear',
    adjectives: ['Ribbed', 'Fine-Gauge', 'Chunky', 'Mock-Neck', 'Cropped', 'Relaxed'],
    nouns: ['Merino Crewneck', 'Cashmere Cardigan', 'Knit Polo', 'Waffle Sweater'],
    fabrics: ['Merino Wool', 'Recycled Cashmere', 'Combed Cotton Knit', 'Alpaca Blend'],
    occasions: ['Workwear', 'Weekend', 'Evening'],
    styles: ['minimalist', 'cozy', 'layered', 'timeless'],
    priceRange: [3499, 7999],
    images: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Tops',
    subcategory: 'Tees',
    adjectives: ['Heavyweight', 'Boxy', 'Garment-Dyed', 'Essential', 'Dropped-Shoulder'],
    nouns: ['Jersey Tee', 'Long-Sleeve Tee', 'Pima Cotton Tee', 'Studio Graphic Tee'],
    fabrics: ['Heavyweight Cotton', 'Supima Jersey', 'Organic Bamboo Cotton'],
    occasions: ['Weekend', 'Athleisure', 'Streetwear'],
    styles: ['streetwear', 'casual', 'everyday', 'minimalist'],
    priceRange: [1499, 3299],
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Outerwear',
    subcategory: 'Blazers',
    adjectives: ['Structured', 'Single-Breasted', 'Unstructured', 'Double-Breasted', 'Relaxed'],
    nouns: ['Wool Blazer', 'Linen Jacket', 'Tailored Suit Jacket', 'Studio Blazer'],
    fabrics: ['Italian Virgin Wool', 'Textured Linen Blend', 'Technical Twill'],
    occasions: ['Workwear', 'Evening'],
    styles: ['tailored', 'minimalist', 'sharp', 'elevated'],
    priceRange: [6999, 14999],
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Outerwear',
    subcategory: 'Coats & Jackets',
    adjectives: ['Belted', 'Water-Resistant', 'Cropped', 'Oversized', 'Quilted'],
    nouns: ['Trench Coat', 'Bomber Jacket', 'Wool Overcoat', 'Coach Jacket', 'Puffer Vest'],
    fabrics: ['Waxed Cotton Gabardine', 'Recycled Nylon', 'Double-Faced Wool'],
    occasions: ['Weekend', 'Workwear', 'Streetwear', 'Athleisure'],
    styles: ['streetwear', 'functional', 'layered', 'modern'],
    priceRange: [6499, 15999],
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Dresses',
    subcategory: 'Midi & Slip Dresses',
    adjectives: ['Bias-Cut', 'Pleated', 'Wrap', 'Tiered', 'Sculpted', 'Backless'],
    nouns: ['Silk Slip Dress', 'Linen Midi Dress', 'Shirt Dress', 'Knit Column Dress'],
    fabrics: ['Mulberry Silk', 'European Linen', 'Ribbed Viscose', 'Organic Cotton Voile'],
    occasions: ['Evening', 'Resort', 'Workwear'],
    styles: ['elegant', 'minimalist', 'fluid', 'romantic'],
    priceRange: [4299, 10999],
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Bottoms',
    subcategory: 'Trousers & Denim',
    adjectives: ['Wide-Leg', 'Pleated', 'Straight-Fit', 'Relaxed', 'High-Waisted', 'Tapered'],
    nouns: ['Tailored Trousers', 'Selvedge Jeans', 'Linen Drawstring Pants', 'Cargo Pants'],
    fabrics: ['Japanese Selvedge Denim', 'Tropical Wool', 'Organic Linen', 'Brushed Twill'],
    occasions: ['Workwear', 'Weekend', 'Streetwear', 'Resort'],
    styles: ['tailored', 'streetwear', 'minimalist', 'versatile'],
    priceRange: [3499, 7999],
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Footwear',
    subcategory: 'Sneakers & Loafers',
    adjectives: ['Minimalist', 'Chunky', 'Suede', 'Hand-Stitched', 'Retro', 'Slip-On'],
    nouns: ['Court Sneakers', 'Penny Loafers', 'Runner Sneakers', 'Chelsea Boots', 'Leather Slides'],
    fabrics: ['Full-Grain Leather', 'Italian Suede', 'Recycled Mesh & Vibram'],
    occasions: ['Weekend', 'Streetwear', 'Workwear', 'Athleisure'],
    styles: ['streetwear', 'minimalist', 'sporty', 'classic'],
    priceRange: [4999, 12999],
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    category: 'Accessories',
    subcategory: 'Bags & Eyewear',
    adjectives: ['Structured', 'Crossbody', 'Woven', 'Acetate', 'Minimalist'],
    nouns: ['Leather Tote', 'Sling Bag', 'Sunglasses', 'Cashmere Scarf', 'Buckle Belt'],
    fabrics: ['Vegetable-Tanned Leather', 'Plant-Based Acetate', 'Woven Raffia', 'Recycled Canvas'],
    occasions: ['Weekend', 'Workwear', 'Resort', 'Evening'],
    styles: ['minimalist', 'elevated', 'functional', 'editorial'],
    priceRange: [2299, 8999],
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
    ],
  },
]

// Specific Unsplash fashion image per product noun so every item's photo matches its name
const NOUN_IMAGES = {
  'Camp-Collar Shirt': 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
  'Poplin Button-Down': 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
  'Oxford Shirt': 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80',
  'Utility Overshirt': 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?auto=format&fit=crop&w=600&q=80',
  'Merino Crewneck': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
  'Cashmere Cardigan': 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80',
  'Knit Polo': 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=600&q=80',
  'Waffle Sweater': 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80',
  'Jersey Tee': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
  'Long-Sleeve Tee': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80',
  'Pima Cotton Tee': 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=600&q=80',
  'Studio Graphic Tee': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
  'Wool Blazer': 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
  'Linen Jacket': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80',
  'Tailored Suit Jacket': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=600&q=80',
  'Studio Blazer': 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=600&q=80',
  'Trench Coat': 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=600&q=80',
  'Bomber Jacket': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
  'Wool Overcoat': 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&q=80',
  'Coach Jacket': 'https://images.unsplash.com/photo-1559551409-dadc959f76b8?auto=format&fit=crop&w=600&q=80',
  'Puffer Vest': 'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=600&q=80',
  'Silk Slip Dress': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
  'Linen Midi Dress': 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
  'Shirt Dress': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&q=80',
  'Knit Column Dress': 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=600&q=80',
  'Tailored Trousers': 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80',
  'Selvedge Jeans': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80',
  'Linen Drawstring Pants': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80',
  'Cargo Pants': 'https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?auto=format&fit=crop&w=600&q=80',
  'Court Sneakers': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
  'Penny Loafers': 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=600&q=80',
  'Runner Sneakers': 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=600&q=80',
  'Chelsea Boots': 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=600&q=80',
  'Leather Slides': 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80',
  'Leather Tote': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
  'Sling Bag': 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
  'Sunglasses': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
  'Cashmere Scarf': 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=600&q=80',
  'Buckle Belt': 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80',
}

const TOTAL_PRODUCTS = 224
const products = []

for (let i = 1; i <= TOTAL_PRODUCTS; i++) {
  const tpl = TEMPLATES[(i - 1) % TEMPLATES.length]
  const adj = pick(tpl.adjectives)
  const noun = pick(tpl.nouns)
  const color = pick(COLORS)
  const fabric = pick(tpl.fabrics)
  const occasion = pick(tpl.occasions)
  const brand = pick(BRANDS)
  const price = randInt(tpl.priceRange[0], tpl.priceRange[1])
  const onSale = rng() < 0.22
  const originalPrice = onSale ? Math.round(price * 1.25) : null
  const isNewArrival = i > TOTAL_PRODUCTS - 18 // Last 18 items are cold-start new products
  const rating = Number((4.0 + rng() * 0.95).toFixed(1))
  const reviewCount = isNewArrival ? 0 : randInt(12, 340)
  const popularityScore = isNewArrival ? 0 : Math.round((rating / 5) * 60 + Math.min(reviewCount / 340, 1) * 40)

  const styleSet = new Set([
    ...tpl.styles.slice(0, 2),
    occasion.toLowerCase(),
    color.name.toLowerCase(),
  ])

  products.push({
    id: `SG-${String(i).padStart(3, '0')}`,
    title: `${adj} ${color.name} ${noun}`,
    brand,
    category: tpl.category,
    subcategory: tpl.subcategory,
    price,
    originalPrice,
    color: color.name,
    colorHex: color.hex,
    fabric,
    occasion,
    styleTags: Array.from(styleSet),
    rating,
    reviewCount,
    popularityScore,
    isNewArrival,
    image: NOUN_IMAGES[noun] || tpl.images[i % tpl.images.length],
    description: `Crafted from ${fabric.toLowerCase()} in a ${color.name.toLowerCase()} finish, this ${adj.toLowerCase()} ${noun.toLowerCase()} by ${brand} is designed for ${occasion.toLowerCase()} styling with effortless drape and modern proportions.`,
  })
}

// Synthetic user personas + 45 total users for Collaborative Filtering
const PERSONAS = [
  {
    id: 'user_cold_start',
    name: 'New Visitor (Cold Start)',
    badge: 'Cold Start · 0 history',
    description: 'Brand new shopper with zero prior clicks or purchases.',
    preferredCategories: [],
    preferredOccasions: [],
    preferredStyles: [],
    isColdStart: true,
  },
  {
    id: 'user_maya',
    name: 'Maya · Minimalist Workwear',
    badge: 'Returning · Tailored',
    description: 'Loves structured blazers, silk slip dresses, and neutral workwear.',
    preferredCategories: ['Outerwear', 'Dresses', 'Tops', 'Accessories'],
    preferredOccasions: ['Workwear', 'Evening'],
    preferredStyles: ['minimalist', 'tailored', 'elegant'],
    isColdStart: false,
  },
  {
    id: 'user_aarav',
    name: 'Aarav · Streetwear & Sneakers',
    badge: 'Returning · Streetwear',
    description: 'Gravitates toward boxy tees, cargo/denim bottoms, and court sneakers.',
    preferredCategories: ['Footwear', 'Tops', 'Bottoms', 'Outerwear'],
    preferredOccasions: ['Streetwear', 'Weekend'],
    preferredStyles: ['streetwear', 'casual', 'modern'],
    isColdStart: false,
  },
  {
    id: 'user_liam',
    name: 'Liam · Resort & Linen',
    badge: 'Returning · Resort',
    description: 'Prefers breathable linen shirts, drawstring trousers, and woven accessories.',
    preferredCategories: ['Tops', 'Bottoms', 'Accessories'],
    preferredOccasions: ['Resort', 'Weekend'],
    preferredStyles: ['breathable', 'minimalist', 'casual'],
    isColdStart: false,
  },
]

const CLUSTER_DEFS = PERSONAS.filter((p) => !p.isColdStart)
const syntheticUsers = [...PERSONAS]
for (let u = 1; u <= 41; u++) {
  const base = CLUSTER_DEFS[u % CLUSTER_DEFS.length]
  syntheticUsers.push({
    id: `user_sim_${u}`,
    name: `Shopper ${u}`,
    badge: 'Synthetic',
    description: base.description,
    preferredCategories: base.preferredCategories,
    preferredOccasions: base.preferredOccasions,
    preferredStyles: base.preferredStyles,
    isColdStart: false,
    isInternal: true,
  })
}

const interactions = []
const WEIGHT_MAP = { view: 1, wishlist: 2, cart: 3, purchase: 5 }

for (const user of syntheticUsers) {
  if (user.isColdStart) continue

  // Pick ~32 products biased toward the user's taste cluster
  const scored = products
    .filter((p) => !p.isNewArrival) // Cold-start new items have 0 interactions
    .map((p) => {
      let affinity = rng() * 0.6
      if (user.preferredCategories.includes(p.category)) affinity += 1.0
      if (user.preferredOccasions.includes(p.occasion)) affinity += 1.1
      if (p.styleTags.some((t) => user.preferredStyles.includes(t))) affinity += 0.9
      return { product: p, affinity }
    })
    .sort((a, b) => b.affinity - a.affinity)

  const pool = scored.slice(0, 65)
  const numInteractions = randInt(24, 38)
  const chosen = new Set()

  for (let k = 0; k < numInteractions; k++) {
    const candidate = pool[randInt(0, pool.length - 1)].product
    if (chosen.has(candidate.id)) continue
    chosen.add(candidate.id)

    const roll = rng()
    const eventType =
      roll < 0.35 ? 'view' : roll < 0.6 ? 'wishlist' : roll < 0.8 ? 'cart' : 'purchase'

    interactions.push({
      userId: user.id,
      productId: candidate.id,
      eventType,
      weight: WEIGHT_MAP[eventType],
    })
  }
}

fs.mkdirSync(dataDir, { recursive: true })
fs.writeFileSync(path.join(dataDir, 'products.json'), JSON.stringify(products, null, 2))
fs.writeFileSync(
  path.join(dataDir, 'users.json'),
  JSON.stringify(
    syntheticUsers.filter((u) => !u.isInternal),
    null,
    2
  )
)
fs.writeFileSync(path.join(dataDir, 'interactions.json'), JSON.stringify(interactions, null, 2))

console.log(
  `Generated ${products.length} products (${products.filter((p) => p.isNewArrival).length} cold-start new arrivals), ${syntheticUsers.length} users, ${interactions.length} interactions.`
)
