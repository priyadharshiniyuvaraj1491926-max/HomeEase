export class ApiError extends Error {
  constructor(status, message = `Request failed with status ${status}.`) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function requestJson(input, options = {}) {
  const response = await fetch(input, {
    credentials: 'same-origin',
    ...options,
  })

  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(response.status, payload?.error || `Request failed with status ${response.status}.`)
  }
  return payload
}
