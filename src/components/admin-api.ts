import type { CmsSnapshot } from '@/content/cms'

export type Draft = { cleanupWarning?: string; draft: CmsSnapshot; revision: number; releaseId: string }
export type AdminApi = <T>(path: string, options?: RequestInit) => Promise<T>

export class AdminRequestError extends Error {
  constructor(message: string, readonly status: number) { super(message) }
}

export async function requestAdmin<T>(token: string, path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Authorization', 'Bearer ' + token)
  if (options.body && !(options.body instanceof Blob)) headers.set('Content-Type', 'application/json')
  const response = await fetch('/api/admin/' + path, { ...options, headers, cache: 'no-store' })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) throw new AdminRequestError(data?.error ?? 'Panel sedang tidak tersedia. Coba kembali.', response.status)
  return data as T
}
