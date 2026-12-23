import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import AppShell from './AppShell.jsx'

afterEach(() => {
  cleanup()
})

function renderShell(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<AppShell />}>
          <Route
            path="/"
            element={
              <main id="main-content">
                <h1>Home page</h1>
              </main>
            }
          />
          <Route
            path="/services"
            element={
              <main id="main-content">
                <h1>Services page</h1>
              </main>
            }
          />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('app shell', () => {
  it('provides shared navigation, footer, and a main-content skip link', () => {
    renderShell()

    expect(
      screen.getByRole('link', { name: 'Skip to main content' }),
    ).toHaveAttribute('href', '#main-content')
    expect(
      screen.getByRole('navigation', { name: 'Primary navigation' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Thoughtfully made for the place you call home.'),
    ).toBeInTheDocument()
  })

  it('opens and closes the mobile menu with Escape and restores focus', () => {
    renderShell()
    const menuButton = screen.getByRole('button', {
      name: 'Open primary navigation',
    })

    fireEvent.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).toHaveFocus()
  })

  it('closes the mobile menu after navigation', () => {
    renderShell()
    fireEvent.click(
      screen.getByRole('button', { name: 'Open primary navigation' }),
    )
    fireEvent.click(screen.getByRole('link', { name: 'Services' }))

    expect(screen.getByRole('heading', { name: 'Services page' })).toBeVisible()
    expect(
      screen.getByRole('button', { name: 'Open primary navigation' }),
    ).toHaveAttribute('aria-expanded', 'false')
  })
})
