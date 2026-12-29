import { afterEach, describe, expect, it, vi } from 'vitest'
import { cancelCustomerBooking, getCustomerBookings } from './bookings.js'

afterEach(() => vi.unstubAllGlobals())

describe('customer booking API', () => {
  it('requests bookings for the authenticated session without an email parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ bookings: [] }) })
    vi.stubGlobal('fetch', fetchMock)
    await expect(getCustomerBookings()).resolves.toEqual({ bookings: [] })
    expect(fetchMock).toHaveBeenCalledWith('/bookings/api', undefined)
  })

  it('posts a cancellation request for the selected booking', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ message: 'Booking cancelled successfully.' }) })
    vi.stubGlobal('fetch', fetchMock)
    await expect(cancelCustomerBooking(42)).resolves.toEqual({ message: 'Booking cancelled successfully.' })
    expect(fetchMock).toHaveBeenCalledWith('/bookings/api/42/cancel', { method: 'POST' })
  })
})
