import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../app/App.jsx'
import { getCurrentUser, loginAccount } from '../api/auth.js'

vi.mock('../api/auth.js', () => ({
  getCurrentUser: vi.fn(), loginAccount: vi.fn(), registerAccount: vi.fn(),
  logoutAccount: vi.fn(), updateCurrentUser: vi.fn(),
}))
vi.mock('../api/bookings.js', () => ({ getCustomerBookings: vi.fn().mockResolvedValue({ bookings: [] }), cancelCustomerBooking: vi.fn() }))

beforeEach(() => {
  getCurrentUser.mockRejectedValue(new Error('No active session'))
  loginAccount.mockReset()
})
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderLogin() {
  return render(<MemoryRouter initialEntries={['/login']}><AppRoutes /></MemoryRouter>)
}

describe('login page', () => {
  it('renders labeled required fields and registration link', () => {
    renderLogin()
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible()
    expect(screen.getByLabelText('Email address')).toBeRequired()
    expect(screen.getByLabelText('Password')).toBeRequired()
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/register')
  })

  it('shows associated validation errors for missing fields', () => {
    renderLogin()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Email address: Enter your email address.')
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-describedby', 'login-email-error')
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-describedby', 'login-password-error')
    expect(loginAccount).not.toHaveBeenCalled()
  })

  it('toggles password visibility', () => {
    renderLogin()
    const password = screen.getByLabelText('Password')
    expect(password).toHaveAttribute('type', 'password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument()
  })

  it('submits credentials to the authentication API and handles rejection', async () => {
    loginAccount.mockRejectedValue(new Error('Invalid email or password.'))
    renderLogin()
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'user@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.')
    expect(loginAccount).toHaveBeenCalledWith({ email: 'user@example.com', password: 'wrong-password' })
  })
})
