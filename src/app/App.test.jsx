import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App.jsx'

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
})
