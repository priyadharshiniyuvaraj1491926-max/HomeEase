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
  price: 0,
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
  it('loads and displays fields returned by the service catalogue contract', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ services: [serviceFixture], count: 1 }),
    )
    vi.stubGlobal('fetch', fetchMock)
    renderServicesPage()

    expect(await screen.findByRole('heading', { name: 'Test catalogue entry' }))
      .toBeVisible()
    expect(screen.getByText('Test category')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Book this service' })).toHaveAttribute('href', '/services/1/book')
    expect(screen.getByText('Duration: 60 minutes')).toBeVisible()
    expect(fetchMock).toHaveBeenCalledWith('/services/api?sort=name', undefined)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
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
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: 'private detail' }, 500))
      .mockResolvedValueOnce(jsonResponse({ services: [], count: 0 }))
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
    expect(fetchMock).toHaveBeenCalledTimes(2)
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
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/services/api?q=cleaning&sort=name',
        undefined,
      )
    })
  })
})
