import type { ApiResponse } from '../types'

const API_BASE = 'http://localhost:8080'

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  const json: ApiResponse<T> = await res.json()
  if (!json.success) {
    throw new Error(json.message || json.error || 'Request failed')
  }
  return json.data
}
