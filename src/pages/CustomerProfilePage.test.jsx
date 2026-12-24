import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CustomerProfilePage from './CustomerProfilePage.jsx'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('customer profile page', () => {
  it('states that profile data is pending integration without showing personal details', () => {
    render(
      <MemoryRouter>
        <CustomerProfilePage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Your profile' })).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent(
      'Profile details are not connected yet',
    )
    expect(screen.getByRole('status')).toHaveTextContent('No personal details are displayed.')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('validates required profile fields and associates inline errors', () => {
    render(
      <MemoryRouter>
        <CustomerProfilePage />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    const name = screen.getByLabelText('Full name')
    const email = screen.getByLabelText('Email address')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Name: Enter your name.',
    )
    expect(name).toHaveAttribute('aria-describedby', 'profile-name-error')
    expect(email).toHaveAttribute('aria-describedby', 'profile-email-error')
  })

  it('rejects malformed email addresses', () => {
    render(
      <MemoryRouter>
        <CustomerProfilePage />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }))
    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'A Customer' },
    })
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'not-an-email' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Email address: Enter a valid email address.',
    )
  })

  it('does not send profile data when valid fields are submitted', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    render(
      <MemoryRouter>
        <CustomerProfilePage />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }))
    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Test-only name' },
    })
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Changes are not saved because profile updates are not connected.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('cancels the edit form without implying that changes were saved', () => {
    render(
      <MemoryRouter>
        <CustomerProfilePage />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(
      screen.getByRole('heading', { name: 'Profile details are not connected yet' }),
    ).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('links to the existing services page', () => {
    render(
      <MemoryRouter>
        <CustomerProfilePage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: 'Browse available services' }),
    ).toHaveAttribute('href', '/services')
  })
})
