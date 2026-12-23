import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { AppRoutes } from './App.jsx'

afterEach(() => {
  cleanup()
})

describe('application routes', () => {
  it('renders the HomeEase welcome page at the root route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: /what feels like home/i,
      }),
    ).toBeInTheDocument()
  })

  it('renders a recovery route for unknown paths', () => {
    render(
      <MemoryRouter initialEntries={['/does-not-exist']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', {
        name: /looks like this page took a wrong turn/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /back to homeease/i }),
    ).toHaveAttribute('href', '/')
  })

  it('renders booking history from the primary navigation', () => {
    render(
      <MemoryRouter initialEntries={['/bookings']}>
        <AppRoutes />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Booking history' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Bookings' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
