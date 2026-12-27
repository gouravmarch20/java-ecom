import { useState, useEffect } from 'react'
import { useApi } from '../hooks/useApi'
import { getAllCategories, createCategory, deleteCategory, getCategoryProductCount } from '../api/categories'
import type { Category } from '../types'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'

function CategoryRow({ category, onDelete }: { category: Category; onDelete: (id: number) => void }) {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    getCategoryProductCount(category.id).then(setCount).catch(() => setCount(0))
  }, [category.id])

  return (
    <tr className="border-b last:border-0 hover:bg-gray-50">
      <td className="py-3 px-4 text-gray-700 font-medium">{category.id}</td>
      <td className="py-3 px-4 text-gray-800">{category.name}</td>
      <td className="py-3 px-4">
        <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-2 py-0.5 rounded-full">
          {count === null ? '…' : count} products
        </span>
      </td>
      <td className="py-3 px-4 text-xs text-gray-400">{new Date(category.createdAt).toLocaleDateString()}</td>
      <td className="py-3 px-4">
        <button
          onClick={() => {
            if (count && count > 0) {
              if (!confirm(`This category has ${count} product(s). Deleting it will cascade-delete them. Continue?`)) return
            }
            onDelete(category.id)
          }}
          className="text-xs text-red-500 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </td>
    </tr>
  )
}

export default function CategoriesPage() {
  const { data: categories, loading, error, refetch } = useApi(getAllCategories)
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!name.trim()) { setFormError('Category name is required.'); return }
    setSubmitting(true)
    try {
      await createCategory(name.trim())
      setName('')
      refetch()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to create category')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteCategory(id)
      refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Categories</h1>

      {/* Create form */}
      <div className="bg-white rounded-xl shadow p-5 mb-6">
        <h2 className="font-semibold text-gray-700 mb-3">New Category</h2>
        <form onSubmit={handleCreate} className="flex gap-3">
          <input
            className="input flex-1"
            placeholder="Category name *"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <button type="submit" disabled={submitting} className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm">
            {submitting ? 'Adding…' : 'Add'}
          </button>
        </form>
        {formError && <p className="text-red-500 text-sm mt-2">{formError}</p>}
      </div>

      {error && <ErrorBanner message={error} />}
      {loading ? <Spinner /> : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
              <tr>
                <th className="py-3 px-4 text-left">ID</th>
                <th className="py-3 px-4 text-left">Name</th>
                <th className="py-3 px-4 text-left">Products</th>
                <th className="py-3 px-4 text-left">Created</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories?.map(c => (
                <CategoryRow key={c.id} category={c} onDelete={handleDelete} />
              ))}
              {categories?.length === 0 && (
                <tr><td colSpan={5} className="text-center text-gray-400 py-8">No categories yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
