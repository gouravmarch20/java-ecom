import { apiFetch } from './client'
import type { Category } from '../types'

const BASE = '/api/v1/categories'

export const getAllCategories = () => apiFetch<Category[]>(BASE)

export const getCategoryById = (id: number) => apiFetch<Category>(`${BASE}/${id}`)

export const createCategory = (name: string) =>
  apiFetch<Category>(BASE, {
    method: 'POST',
    body: JSON.stringify({ name }),
  })

export const deleteCategory = (id: number) =>
  apiFetch<void>(`${BASE}/${id}`, { method: 'DELETE' })

export const getCategoryProductCount = (id: number) =>
  apiFetch<number>(`${BASE}/${id}/products/count`)
