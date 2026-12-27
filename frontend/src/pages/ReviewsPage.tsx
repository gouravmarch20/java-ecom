import { useApi } from '../hooks/useApi'
import { getAllReviews, deleteReview } from '../api/reviews'
import StarRating from '../components/StarRating'
import Spinner from '../components/Spinner'
import ErrorBanner from '../components/ErrorBanner'

export default function ReviewsPage() {
  const { data: reviews, loading, error, refetch } = useApi(getAllReviews)

  async function handleDelete(id: number) {
    if (!confirm('Delete this review?')) return
    try {
      await deleteReview(id)
      refetch()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">All Reviews</h1>

      {error && <ErrorBanner message={error} />}
      {loading ? <Spinner /> : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
              <tr>
                <th className="py-3 px-4 text-left">ID</th>
                <th className="py-3 px-4 text-left">Product</th>
                <th className="py-3 px-4 text-left">User</th>
                <th className="py-3 px-4 text-left">Rating</th>
                <th className="py-3 px-4 text-left">Comment</th>
                <th className="py-3 px-4 text-left">Date</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews?.map(r => (
                <tr key={r.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-500">{r.id}</td>
                  <td className="py-3 px-4 font-medium text-gray-800">{r.productName}</td>
                  <td className="py-3 px-4 text-gray-600">{r.userId}</td>
                  <td className="py-3 px-4"><StarRating value={Number(r.rating)} /></td>
                  <td className="py-3 px-4 text-gray-600 max-w-xs truncate">{r.comment}</td>
                  <td className="py-3 px-4 text-gray-400 whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="text-xs text-red-500 border border-red-200 px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {reviews?.length === 0 && (
                <tr><td colSpan={7} className="text-center text-gray-400 py-8">No reviews yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
