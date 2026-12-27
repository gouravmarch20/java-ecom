export interface ApiResponse<T> {
  success: boolean
  message: string
  error?: string
  data: T
}

export interface Category {
  id: number
  name: string
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: number
  title: string
  description: string
  price: number
  image: string
  rating: number
}

export interface ProductWithDetails extends Product {
  category: string
}

export type OrderStatus = 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'

export interface Order {
  id: number
  status: OrderStatus
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  productId: number
  productName: string
  productPrice: number
  productImage: string
  quantity: number
  subTotal: number
}

export interface OrderSummary {
  id: number
  status: OrderStatus
  items: OrderItem[]
  totalItems: number
  totalPrice: number
  createdAt: string
  updatedAt: string
}

export interface Review {
  id: number
  orderId: number
  productId: number
  productName: string
  userId: string
  rating: number
  comment: string
  createdAt: string
  updatedAt: string
}

export type OrderItemAction = 'ADD' | 'REMOVE' | 'INCREMENT' | 'DECREMENT'

export interface OrderItemActionDto {
  productId: number
  action: OrderItemAction
  quantity?: number
}
