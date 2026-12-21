import { useState, useEffect } from 'react'
import { X, ShieldCheck, Plus, Trash2, Save, Search, Upload } from 'lucide-react'

const CATEGORIES = ['Tops', 'Outerwear', 'Dresses', 'Bottoms', 'Footwear', 'Accessories']
const OCCASIONS = ['Workwear', 'Weekend', 'Evening', 'Resort', 'Streetwear', 'Athleisure']

export default function AdminModal({ open, onClose, adminEmail, onCatalogUpdated }) {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newProduct, setNewProduct] = useState({
    title: '',
    brand: 'Atelier Nord',
    category: 'Tops',
    occasion: 'Weekend',
    fabric: 'Organic Linen',
    price: 2999,
    image: '',
    isNewArrival: true,
  })
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (!open) return
    fetch('/api/products?limit=250')
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .catch(() => setErrorMsg('Could not load catalog from server.'))
  }, [open])

  if (!open) return null

  const filtered = items.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  )

  function handlePhotoFile(file, onLoaded) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    if (!editing || saving) return
    setSaving(true)
    setErrorMsg('')
    setStatusMsg('')

    try {
      const res = await fetch(`/api/admin/products/${editing.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': adminEmail,
        },
        body: JSON.stringify({
          title: editing.title,
          brand: editing.brand,
          category: editing.category,
          occasion: editing.occasion,
          fabric: editing.fabric,
          price: Number(editing.price),
          image: editing.image,
          isNewArrival: Boolean(editing.isNewArrival),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.message || `Failed to save (${res.status}). Make sure the backend server is running.`)
      } else {
        setItems((prev) => prev.map((p) => (p.id === data.product.id ? data.product : p)))
        setEditing(null)
        setStatusMsg(`Saved changes to ${data.product.id} (${data.product.title})`)
        onCatalogUpdated()
      }
    } catch {
      setErrorMsg('Network error saving product. Ensure `npm run dev` or `npm run server` is running.')
    } finally {
      setSaving(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setErrorMsg('')
    setStatusMsg('')

    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-email': adminEmail,
        },
        body: JSON.stringify(newProduct),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.message || 'Failed to add product.')
      } else {
        setItems((prev) => [data.product, ...prev])
        setCreating(false)
        setNewProduct({
          title: '',
          brand: 'Atelier Nord',
          category: 'Tops',
          occasion: 'Weekend',
          fabric: 'Organic Linen',
          price: 2999,
          image: '',
          isNewArrival: true,
        })
        setStatusMsg(`Added ${data.product.id} (${data.product.title})`)
        onCatalogUpdated()
      }
    } catch {
      setErrorMsg('Network error adding product.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    setErrorMsg('')
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-email': adminEmail },
      })
      if (res.ok) {
        setItems((prev) => prev.filter((p) => p.id !== id))
        setStatusMsg(`Removed ${id}`)
        onCatalogUpdated()
      } else {
        setErrorMsg('Failed to delete product.')
      }
    } catch {
      setErrorMsg('Network error deleting product.')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-gray-950">
                ShopGenius Admin Console
              </h3>
              <p className="text-[11px] text-gray-500">
                Signed in as <span className="font-semibold text-gray-700">{adminEmail}</span> ·{' '}
                {items.length} products listed
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-[#FAFAFB] px-6 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter products by ID, name, or category..."
              className="h-9 w-72 rounded-full border border-gray-200 bg-white pl-9 pr-4 text-xs focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            {statusMsg && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                {statusMsg}
              </span>
            )}
            {errorMsg && (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
                {errorMsg}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setCreating((v) => !v)
                setEditing(null)
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gray-950 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </button>
          </div>
        </div>

        {/* Create Form */}
        {creating && (
          <form
            onSubmit={handleCreate}
            className="grid grid-cols-1 gap-3 border-b border-gray-100 bg-emerald-50/40 px-6 py-4 sm:grid-cols-4"
          >
            <input
              required
              placeholder="Product Title"
              value={newProduct.title}
              onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs sm:col-span-2"
            />
            <input
              placeholder="Brand"
              value={newProduct.brand}
              onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs"
            />
            <input
              type="number"
              required
              placeholder="Price (₹)"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs"
            />
            <select
              value={newProduct.category}
              onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={newProduct.occasion}
              onChange={(e) => setNewProduct({ ...newProduct, occasion: e.target.value })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs"
            >
              {OCCASIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input
                placeholder="Photo URL (or upload →)"
                value={newProduct.image}
                onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                className="h-9 flex-1 rounded-xl border border-gray-200 bg-white px-3 text-xs"
              />
              <label className="inline-flex h-9 items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handlePhotoFile(e.target.files?.[0], (url) =>
                      setNewProduct((prev) => ({ ...prev, image: url }))
                    )
                  }
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer sm:col-span-4"
            >
              {saving ? 'Saving...' : 'Save New Product'}
            </button>
          </form>
        )}

        {/* Edit Form */}
        {editing && (
          <form
            onSubmit={handleSaveEdit}
            className="grid grid-cols-1 gap-3 border-b border-gray-100 bg-blue-50/40 px-6 py-4 sm:grid-cols-6"
          >
            <div className="flex items-center gap-2 sm:col-span-2">
              <img
                src={editing.image}
                alt={editing.title}
                className="h-9 w-9 shrink-0 rounded-lg object-cover border border-gray-200 bg-white"
              />
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs"
                placeholder="Product Title"
              />
            </div>
            <input
              type="number"
              required
              value={editing.price}
              onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs"
              placeholder="Price (₹)"
            />
            <select
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <div className="flex items-center gap-1.5 sm:col-span-2">
              <input
                value={editing.image}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                className="h-9 flex-1 rounded-xl border border-gray-200 bg-white px-3 text-xs"
                placeholder="Photo URL"
              />
              <label className="inline-flex h-9 items-center gap-1 rounded-xl border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handlePhotoFile(e.target.files?.[0], (url) =>
                      setEditing((prev) => ({ ...prev, image: url }))
                    )
                  }
                />
              </label>
            </div>

            <div className="flex items-center gap-2 sm:col-span-6 justify-end">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-1.5 text-xs text-gray-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gray-950 px-5 py-1.5 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {/* Product Table */}
        <div className="flex-1 overflow-y-auto px-6 py-3">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-white text-[11px] uppercase text-gray-400">
              <tr className="border-b border-gray-100">
                <th className="py-2.5">Photo</th>
                <th className="py-2.5">ID</th>
                <th className="py-2.5">Product</th>
                <th className="py-2.5">Category</th>
                <th className="py-2.5">Occasion</th>
                <th className="py-2.5">Price (INR)</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.slice(0, 60).map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAFB]">
                  <td className="py-2">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="h-9 w-8 rounded-lg object-cover bg-gray-100"
                    />
                  </td>
                  <td className="py-2.5 font-mono text-[11px] text-gray-500">{p.id}</td>
                  <td className="py-2.5 font-medium text-gray-900">{p.title}</td>
                  <td className="py-2.5 text-gray-600">{p.category}</td>
                  <td className="py-2.5 text-gray-600">{p.occasion}</td>
                  <td className="py-2.5 font-semibold text-gray-950">
                    ₹{p.price.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing({ ...p })
                        setCreating(false)
                      }}
                      className="mr-2 rounded-lg border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="rounded-lg p-1 text-gray-400 hover:text-rose-600 cursor-pointer"
                      title="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
