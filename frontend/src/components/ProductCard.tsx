import { useNavigate } from 'react-router-dom'
import type { Product } from '../types'
import StarRating from './StarRating'

interface Props {
  product: Product
  onDelete: (id: number) => void
}

export default function ProductCard({ product, onDelete }: Props) {
  const navigate = useNavigate()

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-md transition-shadow flex flex-col overflow-hidden">
      <div
        className="cursor-pointer"
        onClick={() => navigate(`/products/${product.id}`)}
      >
        <img
          src={product.image || 'https://placehold.co/300x200?text=No+Image'}
          alt={product.title}
          className="w-full h-44 object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/300x200?text=No+Image' }}
        />
        <div className="p-4 flex-1">
          <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 mb-1">{product.title}</h3>
          <p className="text-indigo-600 font-bold text-base mb-1">${Number(product.price).toFixed(2)}</p>
          {product.rating != null && <StarRating value={Number(product.rating)} />}
        </div>
      </div>
      <div className="px-4 pb-4">
        <button
          onClick={() => onDelete(product.id)}
          className="mt-2 w-full text-xs text-red-500 border border-red-200 rounded-lg py-1.5 hover:bg-red-50 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  )
}
