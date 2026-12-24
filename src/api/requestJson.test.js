import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, requestJson } from './requestJson.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('requestJson', () => {
  it('forwards the request and parses a successful JSON response', async () => {
    const response = {
      ok: true,
      status: 200,
      json: vi.fn().mockResolvedValue(true),
    }
    const fetchMock = vi.fn().mockResolvedValue(response)
    vi.stubGlobal('fetch', fetchMock)

    const options = { method: 'GET' }
    await expect(requestJson('/services/api', options)).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledWith('/services/api', options)
  })

  it('returns null for a successful response with no content', async () => {
    const response = { ok: true, status: 204, json: vi.fn() }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))

    await expect(requestJson('/services/api', { method: 'DELETE' })).resolves.toBeNull()
    expect(response.json).not.toHaveBeenCalled()
  })

  it('throws an ApiError for HTTP failures without exposing the response body', async () => {
    const response = {
      ok: false,
      status: 500,
      json: vi.fn().mockResolvedValue({ error: 'internal details' }),
    }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))

    const request = requestJson('/services/api')
    await expect(request).rejects.toBeInstanceOf(ApiError)
    await expect(request).rejects.toMatchObject({
      status: 500,
      message: 'Request failed with status 500.',
    })
    expect(response.json).not.toHaveBeenCalled()
  })

  it('propagates network failures', async () => {
    const failure = new TypeError('Network unavailable')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(failure))

    await expect(requestJson('/services/api')).rejects.toBe(failure)
  })
})
