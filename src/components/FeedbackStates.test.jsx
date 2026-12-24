import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { EmptyState, ErrorState, LoadingState } from './FeedbackStates.jsx'

afterEach(cleanup)

describe('shared feedback states', () => {
  it('announces loading with a status role', () => {
    render(<LoadingState label="Loading profile" />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading profile')
  })

  it('announces an error and retries only when a handler is supplied', () => {
    const onRetry = vi.fn()
    render(
      <ErrorState
        title="Profile unavailable"
        message="Try again in a moment."
        onRetry={onRetry}
      />,
    )

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Profile unavailable' })).toBeVisible()
    expect(screen.getByText('Try again in a moment.')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('renders an empty state without presenting it as an error', () => {
    render(
      <EmptyState title="No saved addresses" message="Add an address to continue." />,
    )

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'No saved addresses' })).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not render a retry action without a handler', () => {
    render(<ErrorState message="Please try again later." />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
