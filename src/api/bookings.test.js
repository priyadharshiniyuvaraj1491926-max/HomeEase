import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCustomerBookings } from './bookings.js'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getCustomerBookings', () => {
  it('requests the booking list using a normalized and encoded email', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ bookings: [] }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(getCustomerBookings('  Test+User@Example.com  ')).resolves.toEqual({
      bookings: [],
    })
    expect(fetchMock).toHaveBeenCalledWith(
      '/bookings/api?email=test%2Buser%40example.com',
      undefined,
    )
  })

  it('rejects an empty email without making a request', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    expect(() => getCustomerBookings('  ')).toThrow(
      'A customer email address is required.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
