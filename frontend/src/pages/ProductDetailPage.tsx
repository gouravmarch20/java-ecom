import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { getProductWithDetails } from '../api/products'
import { getReviewsByProductId, createReview, deleteReview } from '../api/reviews'
import StarRating from '../components/StarRating'
import ReviewCard from '../components/ReviewCard'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const productId = Number(id)
  const navigate = useNavigate()

  const { data: product, loading: pLoading, error: pError } = useApi(
    () => getProductWithDetails(productId), [productId]
  )
  const { data: reviews, loading: rLoading, error: rError, refetch: refetchReviews } = useApi(
    () => getReviewsByProductId(productId), [productId]
  )

  const [form, setForm] = useState({ orderId: '', userId: '', rating: 5, comment: '' })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!form.orderId || !form.userId || !form.comment) {
      setFormError('Order ID, User ID and comment are required.')
      return
    }
    setSubmitting(true)
    try {
      await createReview({
        orderId: parseInt(form.orderId),
        productId,
        userId: form.userId,
        rating: form.rating,
        comment: form.comment,
      })
      setForm({ orderId: '', userId: '', rating: 5, comment: '' })
      refetchReviews()
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteReview(reviewId: number) {
    if (!confirm('Delete this review?')) return
    try {
      await deleteReview(reviewId)
      refetchReviews()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  if (pLoading) return <div className="max-w-4xl mx-auto px-4 py-8"><Spinner /></div>
  if (pError) return <div className="max-w-4xl mx-auto px-4 py-8"><ErrorBanner message={pError} /></div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="text-indigo-600 text-sm mb-6 hover:underline">← Back</button>

      {product && (
        <div className="bg-white rounded-xl shadow p-6 flex flex-col sm:flex-row gap-6 mb-8">
          <img
            src={product.image || 'https://placehold.co/300x300?text=No+Image'}
            alt={product.title}
            className="w-full sm:w-56 h-56 object-cover rounded-lg"
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/300x300?text=No+Image' }}
          />
          <div className="flex-1">
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">{product.category}</span>
            <h1 className="text-2xl font-bold text-gray-800 mt-2 mb-1">{product.title}</h1>
            <p className="text-gray-500 text-sm mb-3">{product.description}</p>
            <p className="text-indigo-600 font-bold text-2xl mb-2">${Number(product.price).toFixed(2)}</p>
            {product.rating != null && (
              <div className="flex items-center gap-2">
                <StarRating value={Number(product.rating)} />
                <span className="text-sm text-gray-500">{Number(product.rating).toFixed(1)} / 5</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reviews section */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Reviews</h2>
        {rError && <ErrorBanner message={rError} />}
        {rLoading ? <Spinner /> : (
          <div className="space-y-3">
            {reviews?.map(r => (
              <ReviewCard key={r.id} review={r} onDelete={handleDeleteReview} />
            ))}
            {reviews?.length === 0 && <p className="text-gray-400 text-sm">No reviews yet.</p>}
          </div>
        )}
      </div>

      {/* Add review form */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
        <form onSubmit={handleSubmitReview} className="space-y-3">
          {formError && <p className="text-red-500 text-sm">{formError}</p>}
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="Order ID *" type="number" value={form.orderId} onChange={e => setForm(f => ({ ...f, orderId: e.target.value }))} />
            <input className="input" placeholder="User ID *" value={form.userId} onChange={e => setForm(f => ({ ...f, userId: e.target.value }))} />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Rating</label>
            <StarRating value={form.rating} interactive onChange={v => setForm(f => ({ ...f, rating: v }))} />
          </div>
          <textarea className="input h-20 resize-none" placeholder="Comment *" value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} />
          <button type="submit" disabled={submitting} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors">
            {submitting ? 'Submitting…' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  )
}
