import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../app/App.jsx'

vi.mock('../api/auth.js', () => ({
  getCurrentUser: vi.fn().mockRejectedValue(new Error('No active session')),
  loginAccount: vi.fn(), registerAccount: vi.fn(), logoutAccount: vi.fn(), updateCurrentUser: vi.fn(),
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  }
}

const serviceFixture = {
  id: 1,
  name: 'Test catalogue entry',
  slug: 'test-catalogue-entry',
  short_description: 'Fixture data for the catalogue view.',
  price: 799,
  duration_minutes: 60,
  image_url: '',
  category_name: 'Test category',
  category_slug: 'test-category',
}

function renderServicesPage() {
  return render(
    <MemoryRouter initialEntries={['/services']}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

describe('services page', () => {
  it('loads and displays the service name, category, price, duration, and booking link', async () => {
    const fetchMock = vi.fn().mockImplementation((url) => {
      if (String(url).includes('/services/api/categories')) {
        return Promise.resolve(jsonResponse({ categories: [] }))
      }
      return Promise.resolve(jsonResponse({ services: [serviceFixture], count: 1 }))
    })
    vi.stubGlobal('fetch', fetchMock)
    renderServicesPage()

    expect(await screen.findByRole('heading', { name: 'Test catalogue entry' }))
      .toBeVisible()
    expect(screen.getByText('Test category')).toBeVisible()
    expect(screen.getByText('₹799')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Book this service' })).toHaveAttribute('href', '/services/1/book')
    expect(screen.getByText(/1 hr/)).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith('/services/api?sort=name', undefined)
  })

  it('shows an empty state for a successful empty catalogue', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse({ services: [], count: 0 })),
    )
    renderServicesPage()

    expect(
      await screen.findByRole('heading', { name: 'No services available' }),
    ).toBeVisible()
  })

  it('shows a recoverable error and retries the same request', async () => {
    const serviceResponses = [
      jsonResponse({ error: 'private detail' }, 500),
      jsonResponse({ services: [], count: 0 }),
    ]
    const fetchMock = vi.fn((url) => {
      if (String(url).includes('/services/api/categories')) {
        return Promise.resolve(jsonResponse({ categories: [] }))
      }
      return Promise.resolve(serviceResponses.shift())
    })
    vi.stubGlobal('fetch', fetchMock)
    renderServicesPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The service catalogue returned an error (HTTP 500).',
    )
    expect(screen.queryByText('private detail')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(
      await screen.findByRole('heading', { name: 'No services available' }),
    ).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('sends search terms using the backend query parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ services: [], count: 0 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    renderServicesPage()

    await screen.findByRole('heading', { name: 'No services available' })
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search services' }), {
      target: { value: 'cleaning' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Search services' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/services/api?q=cleaning&sort=name',
        undefined,
      )
    })
  })

  it('loads categories and filters the catalogue by category', async () => {
    const fetchMock = vi.fn((url) => {
      if (String(url).includes('/services/api/categories')) {
        return Promise.resolve(jsonResponse({
          categories: [{ id: 1, name: 'Cleaning', slug: 'cleaning', description: '', service_count: 1 }],
        }))
      }
      return Promise.resolve(jsonResponse({ services: [serviceFixture], count: 1 }))
    })
    vi.stubGlobal('fetch', fetchMock)
    renderServicesPage()

    const cleaningFilter = await screen.findByRole('button', { name: /Cleaning/ })
    expect(cleaningFilter).toBeVisible()
    fireEvent.click(cleaningFilter)

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith('/services/api?category=cleaning&sort=name', undefined)
    })
  })
})
