import { afterEach, describe, expect, it, vi } from 'vitest'
import { cancelCustomerBooking, createCustomerBooking, getCustomerBookings } from './bookings.js'

afterEach(() => vi.unstubAllGlobals())

describe('customer booking API', () => {
  it('requests bookings for the authenticated session without an email parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ bookings: [] }) })
    vi.stubGlobal('fetch', fetchMock)
    await expect(getCustomerBookings()).resolves.toEqual({ bookings: [] })
    expect(fetchMock).toHaveBeenCalledWith('/bookings/api', undefined)
  })

  it('creates a booking with the selected service and ISO date', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 201, json: async () => ({ booking: { id: 4 } }) })
    vi.stubGlobal('fetch', fetchMock)
    const payload = { service_id: 3, scheduled_at: '2027-02-10T10:00:00.000Z' }
    await expect(createCustomerBooking(payload)).resolves.toEqual({ booking: { id: 4 } })
    expect(fetchMock).toHaveBeenCalledWith('/bookings/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  })

  it('posts a cancellation request for the selected booking', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ message: 'Booking cancelled successfully.' }) })
    vi.stubGlobal('fetch', fetchMock)
    await expect(cancelCustomerBooking(42)).resolves.toEqual({ message: 'Booking cancelled successfully.' })
    expect(fetchMock).toHaveBeenCalledWith('/bookings/api/42/cancel', { method: 'POST' })
  })
})
