import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import BookingCreatePage from './BookingCreatePage.jsx'
import { createCustomerBooking } from '../api/bookings.js'

vi.mock('../api/bookings.js', () => ({
  getCustomerBookings: vi.fn(), cancelCustomerBooking: vi.fn(), createCustomerBooking: vi.fn(),
}))
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderPage() {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/services/3/book', state: { serviceName: 'Home cleaning' } }]}>
      <Routes>
        <Route path="/services/:serviceId/book" element={<BookingCreatePage />} />
        <Route path="/bookings" element={<h1>Booking history</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('booking creation page', () => {
  it('renders the selected service, booking steps and required date field', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Let’s get your home sorted.' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Home cleaning' })).toBeVisible()
    expect(screen.getByText('Pick a time')).toBeVisible()
    expect(screen.getByLabelText('Preferred date and time')).toBeRequired()
  })

  it('submits the service id and ISO date to the API', async () => {
    createCustomerBooking.mockResolvedValue({ booking: { id: 9 } })
    renderPage()
    fireEvent.change(screen.getByLabelText('Preferred date and time'), { target: { value: '2099-01-10T10:00' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm service request' }))
    expect(await screen.findByRole('heading', { name: 'Booking history' })).toBeVisible()
    expect(createCustomerBooking).toHaveBeenCalledWith({
      service_id: 3,
      scheduled_at: new Date('2099-01-10T10:00').toISOString(),
    })
  })

  it('shows a recoverable error when the booking API rejects the request', async () => {
    createCustomerBooking.mockRejectedValue(new Error('Selected service is unavailable.'))
    renderPage()
    fireEvent.change(screen.getByLabelText('Preferred date and time'), { target: { value: '2099-01-10T10:00' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm service request' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Selected service is unavailable.')
  })
})
