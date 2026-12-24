import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import BookingHistoryPage from './BookingHistoryPage.jsx'
import { getCustomerBookings } from '../api/bookings.js'

vi.mock('../api/bookings.js', () => ({
  getCustomerBookings: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

function renderPage() {
  return render(
    <MemoryRouter>
      <BookingHistoryPage />
    </MemoryRouter>,
  )
}

describe('booking history page', () => {
  it('loads and displays records returned by the booking API', async () => {
    getCustomerBookings.mockResolvedValue({
      bookings: [{
        id: 17,
        service_id: 2,
        service_name: 'Home cleaning',
        scheduled_at: '2027-01-10T10:00:00+05:30',
        status: 'confirmed',
      }],
    })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'View bookings' }))

    expect(await screen.findByRole('heading', { name: 'Home cleaning' })).toBeVisible()
    expect(screen.getByText('Booking #17')).toBeVisible()
    expect(screen.getByText('confirmed')).toBeVisible()
    expect(getCustomerBookings).toHaveBeenCalledWith('customer@example.com')
  })

  it('shows a distinct empty state when the API returns no records', async () => {
    getCustomerBookings.mockResolvedValue({ bookings: [] })
    renderPage()

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'empty@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'View bookings' }))

    expect(await screen.findByRole('heading', { name: 'No bookings found' })).toBeVisible()
  })

  it('shows an error state when the API request fails', async () => {
    getCustomerBookings.mockRejectedValue(new Error('Request failed'))
    renderPage()

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'customer@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'View bookings' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'We could not load bookings right now.',
    )
  })

  it('explains the current email-only backend security limitation', () => {
    renderPage()

    expect(screen.getByText(/does not yet verify a signed-in customer/)).toBeVisible()
  })

  it('links to the existing services page', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Browse available services' })).toHaveAttribute(
      'href',
      '/services',
    )
  })
})
