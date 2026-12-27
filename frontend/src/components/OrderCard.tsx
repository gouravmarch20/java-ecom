import { useNavigate } from 'react-router-dom'
import type { Order, OrderStatus } from '../types'

const statusStyles: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  SHIPPED: 'bg-blue-100 text-blue-700',
  DELIVERED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
}

interface Props {
  order: Order
  onDelete: (id: number) => void
}

export default function OrderCard({ order, onDelete }: Props) {
  const navigate = useNavigate()

  return (
    <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between gap-4">
      <div
        className="flex-1 cursor-pointer"
        onClick={() => navigate(`/orders/${order.id}`)}
      >
        <p className="font-semibold text-gray-800">Order #{order.id}</p>
        <p className="text-xs text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleString()}</p>
      </div>
      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyles[order.status]}`}>
        {order.status}
      </span>
      <button
        onClick={() => onDelete(order.id)}
        className="text-xs text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
      >
        Delete
      </button>
    </div>
  )
}
