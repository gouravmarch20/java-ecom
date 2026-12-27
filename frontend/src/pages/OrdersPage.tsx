import { useState } from 'react'
import { useApi } from '../hooks/useApi'
import { getAllOrders, createOrder, deleteOrder } from '../api/orders'
import { getAllProducts } from '../api/products'
import OrderCard from '../components/OrderCard'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import Modal from '../components/Modal'
import type { Product } from '../types'

export default function OrdersPage() {
  const { data: orders, loading, error, refetch } = useApi(getAllOrders)
  const { data: products } = useApi(getAllProducts)
  const [showModal, setShowModal] = useState(false)
  const [selected, setSelected] = useState<Record<number, number>>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  function toggleProduct(product: Product) {
    setSelected(prev => {
      if (prev[product.id]) {
        const next = { ...prev }
        delete next[product.id]
        return next
      }
      return { ...prev, [product.id]: 1 }
    })
  }

  function setQuantity(productId: number, qty: number) {
    if (qty < 1) return
    setSelected(prev => ({ ...prev, [productId]: qty }))
  }

  async function handleCreateOrder() {
    setFormError('')
    const items = Object.entries(selected).map(([id, qty]) => ({ productId: Number(id), quantity: qty }))
    if (items.length === 0) { setFormError('Select at least one product.'); return }
    setSubmitting(true)
    try {
      await createOrder(items)
      setShowModal(false)
      setSelected({})
      refetch()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to create order')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this order?')) return
    try {
      await deleteOrder(id)
      refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + New Order
        </button>
      </div>

      {error && <ErrorBanner message={error} />}
      {loading ? <Spinner /> : (
        <div className="space-y-3">
          {orders?.map(o => <OrderCard key={o.id} order={o} onDelete={handleDelete} />)}
          {orders?.length === 0 && <p className="text-center text-gray-400 py-12">No orders yet.</p>}
        </div>
      )}

      {showModal && (
        <Modal title="New Order" onClose={() => { setShowModal(false); setSelected({}) }}>
          <div className="max-h-72 overflow-y-auto space-y-2 mb-4">
            {products?.map(p => (
              <div key={p.id} className="flex items-center gap-3 border rounded-lg p-2">
                <input
                  type="checkbox"
                  checked={!!selected[p.id]}
                  onChange={() => toggleProduct(p)}
                  className="accent-indigo-600"
                />
                <span className="flex-1 text-sm text-gray-700 truncate">{p.title}</span>
                <span className="text-xs text-indigo-600 font-semibold">${Number(p.price).toFixed(2)}</span>
                {selected[p.id] && (
                  <div className="flex items-center gap-1">
                    <button onClick={() => setQuantity(p.id, selected[p.id] - 1)} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-sm font-bold">-</button>
                    <span className="text-sm w-5 text-center">{selected[p.id]}</span>
                    <button onClick={() => setQuantity(p.id, selected[p.id] + 1)} className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 text-sm font-bold">+</button>
                  </div>
                )}
              </div>
            ))}
          </div>
          {formError && <p className="text-red-500 text-sm mb-2">{formError}</p>}
          <button
            onClick={handleCreateOrder}
            disabled={submitting}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? 'Creating…' : `Create Order (${Object.keys(selected).length} item${Object.keys(selected).length !== 1 ? 's' : ''})`}
          </button>
        </Modal>
      )}
    </div>
  )
}
