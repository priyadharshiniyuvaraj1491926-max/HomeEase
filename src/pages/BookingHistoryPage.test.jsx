import { cleanup, render, screen, waitFor, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import BookingHistoryPage from './BookingHistoryPage.jsx'
import { getCustomerBookings, cancelCustomerBooking } from '../api/bookings.js'

vi.mock('../api/bookings.js', () => ({ getCustomerBookings: vi.fn(), cancelCustomerBooking: vi.fn() }))
beforeEach(() => { getCustomerBookings.mockReset(); cancelCustomerBooking.mockReset() })
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderPage() { return render(<MemoryRouter><BookingHistoryPage /></MemoryRouter>) }

describe('booking history page', () => {
  it('loads the signed-in customer booking list on entry', async () => {
    getCustomerBookings.mockResolvedValue({ bookings: [{ id: 17, service_id: 2, service_name: 'Home cleaning', scheduled_at: '2027-01-10T10:00:00+05:30', status: 'confirmed' }] })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Home cleaning' })).toBeVisible()
    expect(screen.getByText('Booking #17')).toBeVisible()
    expect(screen.getByText('confirmed')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'My bookings' })).toBeVisible()
    expect(getCustomerBookings).toHaveBeenCalledWith()
  })

  it('filters booking records by their current status', async () => {
    getCustomerBookings.mockResolvedValue({ bookings: [
      { id: 17, service_id: 2, service_name: 'Home cleaning', scheduled_at: '2027-01-10T10:00:00Z', status: 'confirmed' },
      { id: 18, service_id: 3, service_name: 'Window cleaning', scheduled_at: '2027-01-11T10:00:00Z', status: 'completed' },
    ] })
    renderPage()
    await screen.findByRole('heading', { name: 'Home cleaning' })
    fireEvent.click(screen.getByRole('button', { name: 'Completed' }))
    expect(screen.getByRole('heading', { name: 'Window cleaning' })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Home cleaning' })).not.toBeInTheDocument()
  })

  it('shows an empty state when there are no bookings', async () => {
    getCustomerBookings.mockResolvedValue({ bookings: [] })
    renderPage()
    expect(await screen.findByRole('heading', { name: 'No bookings yet' })).toBeVisible()
  })

  it('shows an error when the request fails', async () => {
    getCustomerBookings.mockRejectedValue(new Error('Network unavailable'))
    renderPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Network unavailable')
  })

  it('cancels an eligible booking and refreshes the list', async () => {
    getCustomerBookings.mockResolvedValueOnce({ bookings: [{ id: 9, service_id: 1, scheduled_at: '2027-01-10T10:00:00Z', status: 'pending' }] }).mockResolvedValueOnce({ bookings: [] })
    cancelCustomerBooking.mockResolvedValue({ message: 'Booking cancelled successfully.' })
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel request' }))
    await waitFor(() => expect(cancelCustomerBooking).toHaveBeenCalledWith(9))
    expect(await screen.findByRole('heading', { name: 'No bookings yet' })).toBeVisible()
  })
})
