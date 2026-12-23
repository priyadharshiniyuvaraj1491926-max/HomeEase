import { useId } from 'react'
import '../styles/feedback-states.css'

export function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="feedback-state feedback-state--loading" role="status">
      <span className="feedback-state__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({
  title = 'Unable to load this content',
  message,
  onRetry,
}) {
  const titleId = useId()

  return (
    <section
      className="feedback-state"
      role="alert"
      aria-labelledby={titleId}
    >
      <h2 className="feedback-state__title" id={titleId}>
        {title}
      </h2>
      <p className="feedback-state__message">{message}</p>
      {onRetry && (
        <button
          className="feedback-state__retry"
          type="button"
          onClick={onRetry}
        >
          Try again
        </button>
      )}
    </section>
  )
}

export function EmptyState({
  title = 'Nothing here yet',
  message,
}) {
  const titleId = useId()

  return (
    <section
      className="feedback-state"
      role="status"
      aria-labelledby={titleId}
    >
      <h2 className="feedback-state__title" id={titleId}>
        {title}
      </h2>
      <p className="feedback-state__message">{message}</p>
    </section>
  )
}
