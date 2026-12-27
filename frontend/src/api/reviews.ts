import { apiFetch } from './client'
import type { Review } from '../types'

const BASE = '/api/v1/reviews'

export const getAllReviews = () => apiFetch<Review[]>(BASE)

export const getReviewById = (id: number) => apiFetch<Review>(`${BASE}/${id}`)

export const getReviewsByProductId = (productId: number) =>
  apiFetch<Review[]>(`${BASE}/product/${productId}`)

export const getReviewsByOrderId = (orderId: number) =>
  apiFetch<Review[]>(`${BASE}/order/${orderId}`)

export const createReview = (body: {
  orderId: number
  productId: number
  userId: string
  rating: number
  comment: string
}) =>
  apiFetch<Review>(BASE, {
    method: 'POST',
    body: JSON.stringify(body),
  })

export const deleteReview = (id: number) =>
  apiFetch<void>(`${BASE}/${id}`, { method: 'DELETE' })
