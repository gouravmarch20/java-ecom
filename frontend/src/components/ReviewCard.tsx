import type { Review } from '../types'
import StarRating from './StarRating'

interface Props {
  review: Review
  onDelete: (id: number) => void
}

export default function ReviewCard({ review, onDelete }: Props) {
  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-800 text-sm">{review.userId}</p>
          <StarRating value={Number(review.rating)} />
        </div>
        <button
          onClick={() => onDelete(review.id)}
          className="text-xs text-red-500 border border-red-200 px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </div>
      <p className="text-gray-600 text-sm mt-2">{review.comment}</p>
      <p className="text-xs text-gray-400 mt-1">{new Date(review.createdAt).toLocaleString()}</p>
    </div>
  )
}
