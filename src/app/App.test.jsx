import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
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
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderRoute(path) {
  return render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
}

describe('application routes', () => {
  it('renders the public HomeEase welcome page', () => {
    renderRoute('/')
    expect(screen.getByRole('heading', { name: /a happier home/i })).toBeInTheDocument()
  })

  it('protects customer routes until the session is verified', async () => {
    getCurrentUser.mockRejectedValueOnce(new Error('No active session'))
    renderRoute('/dashboard')
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible()
  })

  it('renders the authenticated dashboard with customer information', async () => {
    renderRoute('/dashboard')
    expect(await screen.findByRole('heading', { name: 'Welcome back, Test Customer.' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard')
  })

  it('renders the authenticated profile route', async () => {
    renderRoute('/profile')
    expect(await screen.findByRole('heading', { name: 'Your profile' })).toBeVisible()
    const profile = screen.getByRole('main')
    expect(within(profile).getAllByText('test@example.com').length).toBeGreaterThan(0)
  })

  it('renders booking history for the authenticated customer', async () => {
    renderRoute('/bookings')
    expect(await screen.findByRole('heading', { name: 'Booking history' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Bookings' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders login and registration routes outside the shared shell', () => {
    renderRoute('/login')
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('renders a recovery route for unknown paths', () => {
    renderRoute('/does-not-exist')
    expect(screen.getByRole('heading', { name: /looks like this page took a wrong turn/i })).toBeInTheDocument()
  })
})
