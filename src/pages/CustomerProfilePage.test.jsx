import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CustomerProfilePage from './CustomerProfilePage.jsx'
import { useAuth } from '../auth/AuthContext.jsx'

vi.mock('../auth/AuthContext.jsx', () => ({ useAuth: vi.fn() }))
const saveProfile = vi.fn()
beforeEach(() => { useAuth.mockReturnValue({ user: { name: 'A Customer', email: 'a@example.com', role: 'customer' }, saveProfile }); saveProfile.mockReset() })
afterEach(() => { cleanup(); vi.clearAllMocks() })

function renderPage() { return render(<MemoryRouter><CustomerProfilePage /></MemoryRouter>) }

describe('customer profile page', () => {
  it('shows the authenticated customer details', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Your profile' })).toBeVisible()
    expect(screen.getAllByText('A Customer')).toHaveLength(2)
    expect(screen.getAllByText('a@example.com')).toHaveLength(2)
    expect(screen.getByText('Profile information')).toBeVisible()
    expect(screen.getByText('Account access')).toBeVisible()
    expect(screen.getByRole('link', { name: /Explore services/ })).toHaveAttribute('href', '/services')
    expect(screen.getByRole('link', { name: /View my bookings/ })).toHaveAttribute('href', '/bookings')
  })

  it('validates and saves the customer name', async () => {
    saveProfile.mockResolvedValue({ name: 'Updated Customer', email: 'a@example.com', role: 'customer' })
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Edit details' }))
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Updated Customer' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(saveProfile).toHaveBeenCalledWith({ name: 'Updated Customer' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Your profile has been updated successfully.')
  })

  it('shows API errors and allows cancel', async () => {
    saveProfile.mockRejectedValue(new Error('Unable to save'))
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Edit details' }))
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Changed' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to save')
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getAllByText('A Customer')).toHaveLength(2)
  })
})
