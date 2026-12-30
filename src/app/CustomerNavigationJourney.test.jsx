import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './App.jsx'
import { getCurrentUser } from '../api/auth.js'
import { getCustomerBookings } from '../api/bookings.js'

vi.mock('../api/auth.js', () => ({
  getCurrentUser: vi.fn(), loginAccount: vi.fn(), registerAccount: vi.fn(),
  logoutAccount: vi.fn(), updateCurrentUser: vi.fn(),
}))
vi.mock('../api/bookings.js', () => ({ getCustomerBookings: vi.fn(), cancelCustomerBooking: vi.fn() }))

beforeEach(() => {
  getCurrentUser.mockResolvedValue({ user: { id: 1, name: 'Test Customer', email: 'test@example.com', role: 'customer' } })
  getCustomerBookings.mockResolvedValue({ bookings: [] })
})
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals() })

describe('customer navigation journey', () => {
  it('navigates from Home to Services and authenticated Booking History', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => ({ services: [], count: 0 }),
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<MemoryRouter initialEntries={['/']}><AppRoutes /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: /a happier home/i })).toBeVisible()
    const navigation = screen.getByRole('navigation', { name: 'Primary navigation' })
    const servicesLink = within(navigation).getByRole('link', { name: 'Services' })
    fireEvent.click(servicesLink)
    expect(await screen.findByRole('heading', { name: /good care for/i })).toBeVisible()
    expect(await screen.findByRole('heading', { name: 'No services available' })).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(expect.arrayContaining([
      '/services/api/categories',
      '/services/api?sort=name',
    ]))

    const bookingsLink = within(navigation).getByRole('link', { name: 'Bookings' })
    fireEvent.click(bookingsLink)
    expect(await screen.findByRole('heading', { name: 'Booking history' })).toBeVisible()
    expect(await screen.findByRole('heading', { name: 'No bookings yet' })).toBeVisible()
    expect(screen.queryByLabelText('Email address')).not.toBeInTheDocument()
    expect(screen.queryByText(/does not yet verify a signed-in customer/)).not.toBeInTheDocument()
    await waitFor(() => expect(bookingsLink).toHaveAttribute('aria-current', 'page'))
  })
})
