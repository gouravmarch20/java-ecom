import { apiFetch } from './client'
import type { Product, ProductWithDetails } from '../types'

const BASE = '/api/v1/products'

export const getAllProducts = () => apiFetch<Product[]>(BASE)

export const getProductById = (id: number) => apiFetch<Product>(`${BASE}/${id}`)

export const getProductWithDetails = (id: number) =>
  apiFetch<ProductWithDetails>(`${BASE}/${id}/details`)

export const getProductsByCategory = (categoryName: string) =>
  apiFetch<Product[]>(`${BASE}/search?categoryName=${encodeURIComponent(categoryName)}`)

export const getLinkedCategories = () => apiFetch<string[]>(`${BASE}/categories`)

export const searchProducts = (query: string) =>
  apiFetch<Product[]>(`${BASE}/query?q=${encodeURIComponent(query)}`)

export const createProduct = (body: {
  title: string
  description: string
  price: number
  categoryId: number
  image?: string
  rating?: number
}) =>
  apiFetch<ProductWithDetails>(BASE, {
    method: 'POST',
    body: JSON.stringify(body),
  })

export const deleteProduct = (id: number) =>
  apiFetch<void>(`${BASE}/${id}`, { method: 'DELETE' })
