export class ApiError extends Error {
  constructor(status, message = `Request failed with status ${status}.`) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function requestJson(input, options) {
  const response = await fetch(input, options)
  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const fallback = `Request failed with status ${response.status}.`
    const message = response.status >= 500 ? fallback : (payload?.error || fallback)
    throw new ApiError(response.status, message)
  }
  return payload
}
