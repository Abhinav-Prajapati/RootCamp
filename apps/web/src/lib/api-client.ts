import { hc } from 'hono/client'
import type { AppType } from 'api/src/index'

export const apiClient = hc<AppType>(import.meta.env.VITE_API_URL || 'http://localhost:8787', {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => fetch(input, { ...init, credentials: 'include' }),
})
