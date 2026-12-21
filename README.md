# ShopGenius

**ShopGenius** is an AI-powered online fashion storefront and hybrid recommendation playground built with **React**, **Vite**, **Tailwind CSS**, **Express**, and the **Groq LLM API**. It combines a real-time **Hybrid Recommender System** (TF-IDF Content-Based + Item-Item & User-User Collaborative Filtering) with a grounded **AI Stylist** chatbot, interactive shopper personas, wishlist, shopping bag with demo checkout, persistent order history, and an admin catalog manager.

---

## Key Features

- **Personalized "For You" Feed:** Live hybrid recommendations that adapt immediately as you view products, search, wishlist items, add to bag, or chat with the AI Stylist.
- **Interactive Hybrid Weight (`alpha`) Slider:** Tune the balance between **Content-Based Filtering** and **Collaborative Filtering** in real time, and see per-item score breakdowns (`hybrid`, `content`, `collaborative`, `coldStartBoost`) and explanations.
- **Shopper Personas & Cold-Start Onboarding:** Switch between seeded shopper profiles or test as a **New Visitor (Cold Start)** with category onboarding preferences.
- **AI Stylist Chatbot (`ChatbotDrawer`):** Conversational fashion assistant grounded in the live catalog, returning clickable product cards alongside outfit advice.
- **Full Fashion Catalog:** 224 synthetic fashion items priced in INR (`₹`) across 6 categories (**Tops**, **Outerwear**, **Dresses**, **Bottoms**, **Footwear**, **Accessories**) with search, category/occasion/price/new-arrival filters, and sorting.
- **Shopping Bag, Demo Checkout & Order History:** Supports UPI, Netbanking, and Cash on Delivery (demo) checkout, saving confirmed orders to persistent storage with a **Order History** drawer and one-click **Buy** again.
- **Admin Catalog Manager:** Role-gated modal (by admin email) to create, edit, and delete products directly in `data/products.json`.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, Lucide React icons
- **Backend:** Node.js, Express 5, CORS, `dotenv`
- **LLM Provider:** Groq Chat Completions API (`openai/gpt-oss-120b` by default)
- **Storage:** Local JSON files (`data/*.json`) + browser `localStorage`

---

## How the AI Stylist (LLM) Works

- **Model:** `openai/gpt-oss-120b` via Groq (`https://api.groq.com/openai/v1/chat/completions`), configured with `GROQ_API_KEY` and `GROQ_MODEL` in `.env` (or entered directly in the AI Stylist settings gear in the UI).
- **Grounded Retrieval (RAG-style):** When a user sends a message to `POST /api/chat`:
  1. The message is passed to `recommender.recordTextTaste(userId, lastUserMsg)` so the shopper's recommendation profile adapts to what they asked for.
  2. The server retrieves up to **6 text-search matches** (`searchByText`) plus **4 personalized hybrid picks** (`getRecommendations`), deduplicates them, and injects up to **8 products** (ID, title, brand, INR price, category/subcategory, color, fabric, occasion, rating) into the system prompt.
  3. The LLM is instructed to reference only real product IDs (`SG-xxx`), names, and INR prices from that retrieved context and to reply in clean plain text.
  4. Any `[SG-xxx]` IDs mentioned in the reply are matched back to catalog items and rendered as interactive product cards inside the chat drawer.

---

## How the Hybrid Recommendation Engine Works

The recommender lives in `server/recommender.js` (`HybridRecommender`) and combines four signals:

### 1. Content-Based Filtering (TF-IDF + Cosine Similarity)
- Every product is tokenized from its `title` (2x weight), `styleTags` (2x weight), `category`, `subcategory`, `color`, `fabric`, `occasion`, `brand`, and `description`.
- Sparse L2-normalized TF-IDF vectors are built at startup.
- For an active shopper, a **user centroid vector** is computed as the weighted sum of the TF-IDF vectors of items they interacted with:
  - `view`: weight `1`
  - `text taste` (search / AI Stylist query): weight `1.5`
  - `wishlist`: weight `2`
  - `cart`: weight `3`
  - `purchase`: weight `5`
- Content similarity is the cosine similarity (sparse dot product) between the user centroid and candidate products.

### 2. Collaborative Filtering (Item-Item + User-User)
- **Item-Item:** Compares normalized item-user interaction vectors between candidate products and the user's interacted items.
- **User-User:** Finds peer shoppers whose normalized interaction vectors have cosine similarity `>= 0.08` with the active user, and aggregates their weighted item preferences.
- The collaborative score takes `max(itemItemCollab, peerCollab)`.

### 3. Hybrid Blending
For each candidate product not yet in the user's history:

```text
hybridScore = effectiveAlpha * contentScore + (1 - effectiveAlpha) * collabScore + coldStartBoost
```

- `alpha` defaults to `0.55` in the UI and can be adjusted from `0.0` (pure collaborative) to `1.0` (pure content).

### 4. Cold-Start Handling
- **Cold-Start Users (0 interactions & 0 session clicks):** Ranks items using normalized `popularityScore`, a `+0.35` boost for user-selected onboarding categories, and a `+0.22` boost for new arrivals, then selects a category-diverse list (capped at 3 items per category).
- **Cold-Start New Arrivals (`isNewArrival: true`):** Forces `effectiveAlpha >= 0.85` (relying on content similarity instead of missing interaction history) and adds a `+0.12` exploration boost.

---

## Where Data Is Stored

ShopGenius uses lightweight local JSON files on the server and browser `localStorage` on the client (no external database required):

| Location | Contents | Persistence |
| --- | --- | --- |
| `data/products.json` | 224-item fashion catalog | Read on startup; updated on disk by Admin CRUD |
| `data/users.json` | Predefined shopper personas | Read on startup |
| `data/interactions.json` | Seeded user-product interaction weights | Read on startup; live session interactions are held in memory |
| `data/orders.json` | Checkout order history (`id`, `items`, `total`, `paymentMethod`, `status`, `createdAt`) | Read & written to disk via `GET /api/orders` and `POST /api/orders` |
| Browser `localStorage` | `shopgenius_account` (signed-in name & email) | Persists across browser reloads |
| React state | Shopping bag, wishlist, and session taste signals | In-memory for the current browser session |

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Groq API key:
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
PORT=3001
```

### 3. Run the App
Start both the Express API (`http://localhost:3001`) and Vite frontend (`http://localhost:5173`):
```bash
npm run dev
```

### Other Scripts
- `npm run server` — Run only the Express backend (`server/index.js`)
- `npm run client` — Run only the Vite dev server
- `npm run build` — Build the production frontend into `dist/`
- `npm run seed` — Regenerate the synthetic catalog (`scripts/generateCatalog.mjs`)

---

## API Endpoints

- `GET /api/health` — Server status, Groq configuration check, and catalog/recommender stats
- `GET /api/users` — List shopper personas
- `GET /api/products` — Filterable, searchable, sortable, paginated product catalog
- `GET /api/products/:id/similar` — Top content-similar products for a given product ID
- `GET /api/recommendations` — Hybrid recommendations (`userId`, `alpha`, `limit`, `sessionIds`, `prefs`)
- `POST /api/interactions` — Record `view`, `wishlist`, `cart`, or `purchase` events
- `POST /api/taste-signal` — Adapt user taste from free-text search queries
- `GET /api/orders` — List persisted orders (supports `?email=` filter)
- `POST /api/orders` — Create and persist a new order and log `purchase` interactions
- `POST /api/chat` — Grounded AI Stylist chat endpoint powered by Groq
- `POST / PUT / DELETE /api/admin/products` — Admin catalog CRUD (requires `x-admin-email` header)
