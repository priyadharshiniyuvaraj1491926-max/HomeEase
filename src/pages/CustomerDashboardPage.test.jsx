import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CustomerDashboardPage from './CustomerDashboardPage.jsx'

afterEach(cleanup)

function renderDashboard() {
  return render(
    <MemoryRouter>
      <CustomerDashboardPage />
    </MemoryRouter>,
  )
}

describe('customer dashboard page', () => {
  it('renders the customer overview and a link to existing services', () => {
    renderDashboard()

    expect(
      screen.getByRole('heading', { name: 'Your home, at a glance.' }),
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'A little more ease, soon.' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Explore services' })).toHaveAttribute(
      'href',
      '/services',
    )
  })

  it('clearly explains pending data without showing customer or booking details', () => {
    renderDashboard()

    expect(
      screen.getByRole('heading', { name: 'Your dashboard is taking shape' }),
    ).toBeVisible()
    expect(
      screen.getByText(
        /Customer profile and booking information aren’t connected yet/,
      ),
    ).toBeVisible()
    expect(
      screen.getByText(
        'Your upcoming services will appear here once booking information is connected.',
      ),
    ).toBeVisible()
    expect(
      screen.getByText('Past visits and booking details aren’t available in the dashboard yet.'),
    ).toBeVisible()
    expect(
      screen.getByText(
        'This preview doesn’t display customer or booking data.',
      ),
    ).toBeVisible()
    expect(screen.queryByText(/Priya|₹|\$|Booking #[\w-]+/)).not.toBeInTheDocument()
  })
})
