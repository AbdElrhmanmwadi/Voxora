import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '../auth/authStorage'
import { API_BASE_URL } from '../config/features'
import { ApiClientError, toApiError } from './errors'

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

const axiosClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  headers: { 'Content-Type': 'application/json' }
})

// Every /auth/ call either has no session yet or carries its own token.
const isAuthEndpoint = (url?: string) => Boolean(url?.startsWith('/auth/'))

axiosClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken()
  if (accessToken && !isAuthEndpoint(config.url)) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

// Refresh tokens work once. Requests in this tab share one refresh, and the lock
// makes other tabs wait for it instead of using the same token a second time.
let refreshPromise: Promise<string> | null = null

function withTabLock<T>(run: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks
  return locks ? (locks.request('voxora-token-refresh', run) as Promise<T>) : run()
}

/** @param rejected the access token the server just refused */
export function refreshAccessToken(rejected?: string | null): Promise<string> {
  refreshPromise ??= withTabLock(async () => {
    const current = getAccessToken()
    if (rejected && current && current !== rejected) return current // another tab did it

    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      clearTokens()
      throw new ApiClientError('errors.sessionExpired', 401)
    }
    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refresh_token: refreshToken })
      setTokens(data.access_token, data.refresh_token)
      return data.access_token as string
    } catch (error) {
      const status = error instanceof AxiosError ? error.response?.status : undefined
      // Only a refusal ends the session. A network or server fault must not sign anyone out.
      if (status === 400 || status === 401 || status === 403 || status === 422) {
        clearTokens()
        throw new ApiClientError('errors.sessionExpired', 401)
      }
      throw toApiError(error)
    }
  }).finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryableRequestConfig | undefined
    if (error.response?.status === 401 && request && !request._retry && !isAuthEndpoint(request.url)) {
      request._retry = true
      const rejected = String(request.headers?.Authorization ?? '').replace(/^Bearer /, '')
      request.headers.Authorization = `Bearer ${await refreshAccessToken(rejected)}`
      return axiosClient(request)
    }
    return Promise.reject(toApiError(error))
  }
)

export default axiosClient
