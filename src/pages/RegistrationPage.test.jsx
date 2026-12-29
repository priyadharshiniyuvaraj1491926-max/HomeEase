import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../app/App.jsx'
import { getCurrentUser, registerAccount } from '../api/auth.js'

vi.mock('../api/auth.js', () => ({
  getCurrentUser: vi.fn(), loginAccount: vi.fn(), registerAccount: vi.fn(),
  logoutAccount: vi.fn(), updateCurrentUser: vi.fn(),
}))
vi.mock('../api/bookings.js', () => ({ getCustomerBookings: vi.fn().mockResolvedValue({ bookings: [] }), cancelCustomerBooking: vi.fn() }))

beforeEach(() => { getCurrentUser.mockRejectedValue(new Error('No active session')); registerAccount.mockReset() })
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderRegistration() {
  return render(<MemoryRouter initialEntries={['/register']}><AppRoutes /></MemoryRouter>)
}

describe('registration page', () => {
  it('renders required name, email and password fields', () => {
    renderRegistration()
    expect(screen.getByRole('heading', { name: 'Create an account' })).toBeVisible()
    expect(screen.getByLabelText('Full name')).toBeRequired()
    expect(screen.getByLabelText('Email address')).toBeRequired()
    expect(screen.getByLabelText('Password')).toBeRequired()
  })

  it('validates missing and malformed values', () => {
    renderRegistration()
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Name: Enter your name.')
    expect(screen.getByRole('alert')).toHaveTextContent('Email address: Enter your email address.')
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Customer' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'not-an-email' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'short' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.')
    expect(screen.getByRole('alert')).toHaveTextContent('Password must be at least 8 characters.')
    expect(registerAccount).not.toHaveBeenCalled()
  })

  it('toggles password visibility', () => {
    renderRegistration()
    const password = screen.getByLabelText('Password')
    expect(password).toHaveAttribute('type', 'password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
  })

  it('sends valid account details to the registration API', async () => {
    registerAccount.mockRejectedValue(new Error('An account with this email already exists.'))
    renderRegistration()
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Test Customer' } })
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password-123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('already exists')
    expect(registerAccount).toHaveBeenCalledWith({ name: 'Test Customer', email: 'test@example.com', password: 'test-password-123' })
  })
})
