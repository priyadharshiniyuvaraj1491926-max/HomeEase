import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, requestJson } from './requestJson.js'

afterEach(() => vi.unstubAllGlobals())

describe('requestJson', () => {
  it('forwards options and parses a successful JSON response', async () => {
    const response = { ok: true, status: 200, json: vi.fn().mockResolvedValue(true) }
    const fetchMock = vi.fn().mockResolvedValue(response)
    vi.stubGlobal('fetch', fetchMock)
    const options = { method: 'GET' }
    await expect(requestJson('/services/api', options)).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledWith('/services/api', options)
  })

  it('returns null for a successful no-content response', async () => {
    const response = { ok: true, status: 204, json: vi.fn() }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
    await expect(requestJson('/auth/api/logout', { method: 'POST' })).resolves.toBeNull()
    expect(response.json).not.toHaveBeenCalled()
  })

  it('uses safe API validation messages for client errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 401, json: vi.fn().mockResolvedValue({ error: 'Invalid email or password.' }),
    }))
    await expect(requestJson('/auth/api/login')).rejects.toMatchObject({
      status: 401, message: 'Invalid email or password.',
    })
  })

  it('does not expose server error response details', async () => {
    const response = { ok: false, status: 500, json: vi.fn().mockResolvedValue({ error: 'private detail' }) }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
    await expect(requestJson('/services/api')).rejects.toBeInstanceOf(ApiError)
    await expect(requestJson('/services/api')).rejects.toMatchObject({
      status: 500, message: 'Request failed with status 500.',
    })
  })

  it('propagates network failures', async () => {
    const failure = new TypeError('Network unavailable')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(failure))
    await expect(requestJson('/services/api')).rejects.toBe(failure)
  })
})
