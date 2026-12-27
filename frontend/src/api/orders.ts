import { apiFetch } from './client'
import type { Order, OrderSummary, OrderStatus, OrderItemActionDto } from '../types'

const BASE = '/api/v1/orders'

export const getAllOrders = () => apiFetch<Order[]>(BASE)

export const getOrderById = (id: number) => apiFetch<Order>(`${BASE}/${id}`)

export const getOrderSummary = (id: number) => apiFetch<OrderSummary>(`${BASE}/${id}/summary`)

export const createOrder = (orderItems: { productId: number; quantity: number }[]) =>
  apiFetch<Order>(BASE, {
    method: 'POST',
    body: JSON.stringify({ orderItems }),
  })

export const updateOrder = (
  id: number,
  payload: { status?: OrderStatus; orderItems?: OrderItemActionDto[] }
) =>
  apiFetch<Order>(`${BASE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const deleteOrder = (id: number) =>
  apiFetch<void>(`${BASE}/${id}`, { method: 'DELETE' })
