import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import BookingHistoryPage from './BookingHistoryPage.jsx'

afterEach(() => {
  cleanup()
})

describe('booking history page', () => {
  it('explains that history is pending integration without showing records', () => {
    render(
      <MemoryRouter>
        <BookingHistoryPage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Booking history' }),
    ).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Booking history is not connected yet',
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      'No booking records are shown because a booking-history API is not available yet.',
    )
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('links to the existing services page', () => {
    render(
      <MemoryRouter>
        <BookingHistoryPage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: 'Browse available services' }),
    ).toHaveAttribute('href', '/services')
  })
})
