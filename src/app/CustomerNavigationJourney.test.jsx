import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './App.jsx'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('customer navigation journey', () => {
  it('navigates from Home to Services and Bookings without inventing account data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ services: [], count: 0 }),
    })

    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: /what feels like home/i }),
    ).toBeVisible()

    const navigation = screen.getByRole('navigation', {
      name: 'Primary navigation',
    })
    const servicesLink = within(navigation).getByRole('link', {
      name: 'Services',
    })
    expect(servicesLink).toHaveAttribute('href', '/services')
    fireEvent.click(servicesLink)

    expect(
      await screen.findByRole('heading', { name: 'Browse available services' }),
    ).toBeVisible()
    expect(
      await screen.findByRole('heading', { name: 'No services available' }),
    ).toBeVisible()
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)

    const bookingsLink = within(navigation).getByRole('link', {
      name: 'Bookings',
    })
    expect(bookingsLink).toHaveAttribute('href', '/bookings')
    fireEvent.click(bookingsLink)

    expect(
      await screen.findByRole('heading', { name: 'Booking history' }),
    ).toBeVisible()
    expect(
      screen.getByRole('region', { name: 'Find your bookings' }),
    ).toBeVisible()
    expect(
      screen.getByText(/does not yet verify a signed-in customer/),
    ).toBeVisible()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    await waitFor(() =>
      expect(bookingsLink).toHaveAttribute('aria-current', 'page'),
    )
  })
})
