import { useState, useEffect, useRef } from 'react'
import { useApi } from '../hooks/useApi'
import { getAllProducts, getProductsByCategory, getLinkedCategories, createProduct, deleteProduct, searchProducts } from '../api/products'
import { getAllCategories } from '../api/categories'
import ProductCard from '../components/ProductCard'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import Modal from '../components/Modal'

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounce search input by 400ms
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 400)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [searchQuery])

  const { data: allProducts, loading, error, refetch } = useApi(getAllProducts)
  const { data: linkedCategories } = useApi(getLinkedCategories)
  const { data: fullCategories } = useApi(getAllCategories)

  const { data: filteredProducts, loading: filterLoading, refetch: refetchFiltered } =
    useApi(
      () => activeCategory === 'all' ? getAllProducts() : getProductsByCategory(activeCategory),
      [activeCategory]
    )

  const { data: searchResults, loading: searchLoading } =
    useApi(
      () => debouncedQuery ? searchProducts(debouncedQuery) : Promise.resolve(null),
      [debouncedQuery]
    )

  // Priority: search > category filter > all
  const isSearching = debouncedQuery.length > 0
  const products = isSearching ? searchResults : (activeCategory === 'all' ? allProducts : filteredProducts)
  const isLoading = isSearching ? searchLoading : (activeCategory === 'all' ? loading : filterLoading)

  const [form, setForm] = useState({
    title: '', description: '', price: '', categoryId: '', image: '', rating: '',
  })

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!form.title || !form.price || !form.categoryId) {
      setFormError('Title, price and category are required.')
      return
    }
    setSubmitting(true)
    try {
      await createProduct({
        title: form.title,
        description: form.description,
        price: parseFloat(form.price),
        categoryId: parseInt(form.categoryId),
        image: form.image || undefined,
        rating: form.rating ? parseFloat(form.rating) : undefined,
      })
      setShowModal(false)
      setForm({ title: '', description: '', price: '', categoryId: '', image: '', rating: '' })
      refetch()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to create product')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this product?')) return
    try {
      await deleteProduct(id)
      refetch()
      if (activeCategory !== 'all') refetchFiltered()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + New Product
        </button>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 0 5 11a6 6 0 0 0 12 0z" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Search products by name or description…"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-9 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* Category filter tabs — hidden while searching */}
      {!isSearching && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${activeCategory === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            All
          </button>
          {linkedCategories?.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${activeCategory === cat ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {isSearching && (
        <p className="text-sm text-gray-500 mb-4">
          {isLoading ? 'Searching…' : `${products?.length ?? 0} result${products?.length === 1 ? '' : 's'} for "${debouncedQuery}"`}
        </p>
      )}

      {error && <ErrorBanner message={error} />}
      {isLoading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products?.map((p) => (
            <ProductCard key={p.id} product={p} onDelete={handleDelete} />
          ))}
          {products?.length === 0 && (
            <p className="col-span-full text-center text-gray-400 py-12">No products found.</p>
          )}
        </div>
      )}

      {showModal && (
        <Modal title="New Product" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate} className="space-y-3">
            {formError && <p className="text-red-500 text-sm">{formError}</p>}
            <input className="input" placeholder="Title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <textarea className="input h-20 resize-none" placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <input className="input" placeholder="Price * (e.g. 9.99)" type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <select className="input" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
              <option value="">Select category *</option>
              {fullCategories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className="input" placeholder="Image URL (optional)" value={form.image} onChange={e => setForm(f => ({ ...f, image: e.target.value }))} />
            <input className="input" placeholder="Rating 1-5 (optional)" type="number" step="0.1" min="1" max="5" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} />
            <button type="submit" disabled={submitting} className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors">
              {submitting ? 'Creating…' : 'Create Product'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
