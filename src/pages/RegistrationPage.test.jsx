import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../app/App.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('registration page', () => {
  it('renders the registration route with labeled required fields', () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Create an account' }),
    ).toBeVisible()
    expect(screen.getByLabelText('Email address')).toBeRequired()
    expect(screen.getByLabelText('Password')).toBeRequired()
    expect(
      screen.getByRole('link', { name: 'Return to HomeEase' }),
    ).toHaveAttribute('href', '/')
  })

  it('shows associated errors for missing and malformed fields', () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    const email = screen.getByLabelText('Email address')
    const password = screen.getByLabelText('Password')
    const submit = screen.getByRole('button', { name: 'Create account' })

    fireEvent.click(submit)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Email address: Enter your email address.',
    )
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAttribute('aria-describedby', 'registration-email-error')
    expect(password).toHaveAttribute('aria-describedby', 'registration-password-error')

    fireEvent.change(email, { target: { value: 'not-an-email' } })
    expect(screen.queryByText('Enter your email address.')).not.toBeInTheDocument()
    fireEvent.click(submit)

    expect(screen.getByText('Enter a valid email address.')).toBeVisible()
  })

  it('toggles password visibility with an appropriately named button', () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>,
    )
    const password = screen.getByLabelText('Password')

    expect(password).toHaveAttribute('type', 'password')
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    expect(
      screen.getByRole('button', { name: 'Hide password' }),
    ).toBeInTheDocument()
  })

  it('does not simulate successful registration when backend integration is pending', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(
      <MemoryRouter initialEntries={['/register']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'user@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'a-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Registration is not available yet. No account was created.',
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
