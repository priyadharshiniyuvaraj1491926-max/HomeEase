export class ApiError extends Error {
  constructor(status) {
    super(`Request failed with status ${status}.`)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function requestJson(input, options) {
  const response = await fetch(input, options)

  if (response.status === 204) {
    return null
  }

  if (!response.ok) {
    throw new ApiError(response.status)
  }

  return response.json()
}
