import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CustomerDashboardPage from './CustomerDashboardPage.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { getCustomerBookings } from '../api/bookings.js'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))
vi.mock('../api/bookings.js', () => ({ getCustomerBookings: vi.fn(), cancelCustomerBooking: vi.fn() }))
beforeEach(() => {
  useAuth.mockReturnValue({ user: { name: 'A Customer', email: 'a@example.com' } })
  getCustomerBookings.mockResolvedValue({ bookings: [{ id: 1, status: 'pending' }, { id: 2, status: 'completed' }] })
})
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderDashboard() { return render(<MemoryRouter><CustomerDashboardPage /></MemoryRouter>) }

describe('customer dashboard page', () => {
  it('shows the signed-in customer and live booking summary', async () => {
    renderDashboard()
    expect(screen.getByRole('heading', { name: 'Welcome back, A Customer.' })).toBeVisible()
    expect(await screen.findByText('1')).toBeVisible()
    expect(screen.getByText('2 total bookings')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Manage profile' })).toHaveAttribute('href', '/profile')
    expect(getCustomerBookings).toHaveBeenCalled()
  })

  it('provides navigation to bookings and services', () => {
    renderDashboard()
    expect(screen.getByRole('link', { name: 'Explore services' })).toHaveAttribute('href', '/services')
    expect(screen.getByRole('link', { name: 'View bookings' })).toHaveAttribute('href', '/bookings')
  })
})
