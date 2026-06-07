import { useAuthStore } from '@/stores/useAuthStore'

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly data?: unknown,
  ) {
    super(`HTTP ${status}: ${statusText}`)
    this.name = 'ApiError'
  }
}

type FetchOptions = {
  params?: Record<string, string | number | boolean | undefined>
  signal?: AbortSignal
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: FetchOptions = {},
): Promise<T> {
  let url = `${import.meta.env.VITE_API_BASE_URL}${path}`

  if (options.params) {
    const searchParams = new URLSearchParams()
    for (const [key, value] of Object.entries(options.params)) {
      if (value !== undefined) searchParams.set(key, String(value))
    }
    const qs = searchParams.toString()
    if (qs) url += `?${qs}`
  }

  const token = useAuthStore().token
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const response = await fetch(url, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: options.signal,
  })

  if (response.status === 401) {
    useAuthStore().clearAuth()
    const { router } = await import('@/router')
    await router.push('/login')
    throw new ApiError(401, 'Unauthorized')
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null)
    throw new ApiError(response.status, response.statusText, errorData)
  }

  return response.json() as Promise<T>
}

export const http = {
  get: <T>(path: string, options?: FetchOptions) =>
    request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: Pick<FetchOptions, 'signal'>) =>
    request<T>('POST', path, body, options),
  put: <T>(path: string, body?: unknown, options?: Pick<FetchOptions, 'signal'>) =>
    request<T>('PUT', path, body, options),
  delete: <T>(path: string, options?: Pick<FetchOptions, 'signal'>) =>
    request<T>('DELETE', path, undefined, options),
}
