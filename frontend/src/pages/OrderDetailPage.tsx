import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { getOrderSummary, updateOrder } from '../api/orders'
import { getAllProducts } from '../api/products'
import { getReviewsByOrderId } from '../api/reviews'
import StarRating from '../components/StarRating'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'
import type { OrderStatus } from '../types'

const statusStyles: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  SHIPPED: 'bg-blue-100 text-blue-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

const ALL_STATUSES: OrderStatus[] = ['PENDING', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const orderId = Number(id)
  const navigate = useNavigate()

  const { data: summary, loading, error, refetch } = useApi(
    () => getOrderSummary(orderId), [orderId]
  )
  const { data: allProducts } = useApi(getAllProducts)
  const { data: reviews, loading: rLoading } = useApi(
    () => getReviewsByOrderId(orderId), [orderId]
  )

  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [addProductId, setAddProductId] = useState('')
  const [adding, setAdding] = useState(false)

  async function handleStatusChange(status: OrderStatus) {
    setUpdatingStatus(true)
    try {
      await updateOrder(orderId, { status })
      refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  async function handleItemAction(productId: number, action: 'INCREMENT' | 'DECREMENT' | 'REMOVE') {
    try {
      await updateOrder(orderId, { orderItems: [{ productId, action }] })
      refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update item')
    }
  }

  async function handleAddProduct() {
    if (!addProductId) return
    setAdding(true)
    try {
      await updateOrder(orderId, { orderItems: [{ productId: Number(addProductId), action: 'ADD', quantity: 1 }] })
      setAddProductId('')
      refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to add product')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><Spinner /></div>
  if (error) return <div className="max-w-4xl mx-auto px-4 py-8"><ErrorBanner message={error} /></div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-indigo-600 text-sm mb-6 hover:underline">← Back</button>

      {summary && (
        <>
          {/* Header */}
          <div className="bg-white rounded-xl shadow p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Order #{summary.id}</h1>
              <p className="text-xs text-gray-400 mt-1">{new Date(summary.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-sm font-semibold px-3 py-1 rounded-full ${statusStyles[summary.status]}`}>
                {summary.status}
              </span>
              <select
                value={summary.status}
                onChange={e => handleStatusChange(e.target.value as OrderStatus)}
                disabled={updatingStatus}
                className="text-sm border rounded-lg px-2 py-1.5 text-gray-700 disabled:opacity-50"
              >
                {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Items table */}
          <div className="bg-white rounded-xl shadow overflow-hidden mb-5">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="py-3 px-4 text-left">Product</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-right">Subtotal</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {summary.items?.map(item => (
                  <tr key={item.productId} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.productImage || 'https://placehold.co/40x40?text=?'}
                          alt={item.productName}
                          className="w-10 h-10 object-cover rounded"
                          onError={e => { (e.target as HTMLImageElement).src = 'https://placehold.co/40x40?text=?' }}
                        />
                        <span className="font-medium text-gray-700">{item.productName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-gray-600">${Number(item.productPrice).toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => handleItemAction(item.productId, 'DECREMENT')} className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-600">-</button>
                        <span className="w-5 text-center font-semibold">{item.quantity}</span>
                        <button onClick={() => handleItemAction(item.productId, 'INCREMENT')} className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 font-bold text-gray-600">+</button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-indigo-600">${Number(item.subTotal).toFixed(2)}</td>
                    <td className="py-3 px-4 text-center">
                      <button onClick={() => handleItemAction(item.productId, 'REMOVE')} className="text-xs text-red-500 border border-red-200 px-2 py-1 rounded hover:bg-red-50">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary footer */}
          <div className="bg-white rounded-xl shadow p-5 mb-5 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">Total Items</p>
              <p className="text-2xl font-bold text-gray-800">{summary.totalItems}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total Price</p>
              <p className="text-2xl font-bold text-indigo-600">${Number(summary.totalPrice).toFixed(2)}</p>
            </div>
          </div>

          {/* Add product */}
          <div className="bg-white rounded-xl shadow p-5 mb-8">
            <h3 className="font-semibold text-gray-700 mb-3">Add Product to Order</h3>
            <div className="flex gap-3">
              <select
                className="input flex-1"
                value={addProductId}
                onChange={e => setAddProductId(e.target.value)}
              >
                <option value="">Select a product…</option>
                {allProducts?.map(p => (
                  <option key={p.id} value={p.id}>{p.title} — ${Number(p.price).toFixed(2)}</option>
                ))}
              </select>
              <button
                onClick={handleAddProduct}
                disabled={adding || !addProductId}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm"
              >
                {adding ? 'Adding…' : 'Add'}
              </button>
            </div>
          </div>

          {/* Order reviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Reviews for this Order</h2>
            {rLoading ? <Spinner /> : (
              <div className="space-y-3">
                {reviews?.map(r => (
                  <div key={r.id} className="bg-white rounded-xl shadow p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-gray-700">{r.userId}</span>
                      <span className="text-xs text-gray-400">{r.productName}</span>
                    </div>
                    <StarRating value={Number(r.rating)} />
                    <p className="text-gray-600 text-sm mt-1">{r.comment}</p>
                  </div>
                ))}
                {reviews?.length === 0 && <p className="text-gray-400 text-sm">No reviews for this order.</p>}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
