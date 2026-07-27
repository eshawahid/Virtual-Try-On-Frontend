const DEFAULT_BACKEND_URL = "http://127.0.0.1:8000"

function normalizeBackendBaseUrl(rawUrl: string | undefined): string {
  const input = (rawUrl || DEFAULT_BACKEND_URL).trim()

  const withProtocol = /^https?:\/\//i.test(input) ? input : `http://${input}`

  try {
    const parsed = new URL(withProtocol)
    if (parsed.hostname === "0.0.0.0") {
      parsed.hostname = "127.0.0.1"
    }
    return parsed.toString().replace(/\/$/, "")
  } catch {
    return DEFAULT_BACKEND_URL
  }
}

export const API_BASE_URL = normalizeBackendBaseUrl(process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL)

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

export function imageUrl(path: string): string {
  return apiUrl(path)
}
