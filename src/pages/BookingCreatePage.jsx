import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { createCustomerBooking } from '../api/bookings.js'
import '../styles/booking-create.css'

function localDateTimeMinimum() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

function BookingCreatePage() {
  const { serviceId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const serviceName = location.state?.serviceName || 'Selected service'
  const [scheduledAt, setScheduledAt] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const selectedDate = new Date(scheduledAt)
    if (!scheduledAt || Number.isNaN(selectedDate.getTime()) || selectedDate <= new Date()) {
      setError('Choose a date and time in the future.')
      return
    }
    setSubmitting(true)
    try {
      await createCustomerBooking({
        service_id: Number(serviceId),
        scheduled_at: selectedDate.toISOString(),
      })
      navigate('/bookings', { replace: true, state: { bookingCreated: true } })
    } catch (requestError) {
      setError(requestError.message || 'We could not create your booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="booking-create" id="main-content">
      <div className="booking-create__content">
        <Link className="booking-create__back" to="/services">← Back to services</Link>
        <header className="booking-create__header">
          <p className="booking-create__eyebrow">HOME EASE · SERVICE REQUEST</p>
          <h1>Let’s get your home sorted.</h1>
          <p>Pick a time that works for you. We’ll save your request to your account.</p>
        </header>

        <div className="booking-create__steps" aria-label="Booking steps">
          <div className="booking-create__step booking-create__step--complete"><span>✓</span><div><strong>Choose service</strong><small>Service selected</small></div></div>
          <div className="booking-create__step booking-create__step--active"><span>2</span><div><strong>Pick a time</strong><small>Your preferred schedule</small></div></div>
          <div className="booking-create__step"><span>3</span><div><strong>Request sent</strong><small>Review in My bookings</small></div></div>
        </div>

        <div className="booking-create__layout">
          <section className="booking-create__form-card" aria-labelledby="booking-create-title">
            <div className="booking-create__card-heading">
              <span className="booking-create__card-icon" aria-hidden="true">◷</span>
              <div><p>YOUR SCHEDULE</p><h2 id="booking-create-title">When should we come?</h2></div>
            </div>
            <p className="booking-create__helper">Choose a date and time in the future. You can review the request in your booking history after submitting.</p>
            {error && <p className="booking-create__error" role="alert">{error}</p>}
            <form onSubmit={handleSubmit}>
              <label htmlFor="booking-date">Preferred date and time</label>
              <input id="booking-date" name="scheduledAt" type="datetime-local"
                min={localDateTimeMinimum()} required value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)} />
              <div className="booking-create__actions">
                <button type="submit" disabled={submitting || !scheduledAt}>
                  {submitting ? 'Sending request…' : 'Confirm service request'} <span aria-hidden="true">→</span>
                </button>
                <Link to="/services">Change service</Link>
              </div>
            </form>
            <p className="booking-create__privacy">Your request is linked to your signed-in HomeEase account.</p>
          </section>

          <aside className="booking-create__summary">
            <p className="booking-create__summary-label">YOUR SELECTION</p>
            <span className="booking-create__summary-icon" aria-hidden="true">⌂</span>
            <h2>{serviceName}</h2>
            <p className="booking-create__summary-copy">Selected HomeEase service</p>
            <div className="booking-create__summary-row"><span>Service ID</span><strong>#{serviceId}</strong></div>
            <div className="booking-create__summary-row"><span>Preferred time</span><strong>{scheduledAt ? new Date(scheduledAt).toLocaleString() : 'Not selected yet'}</strong></div>
            <div className="booking-create__summary-note"><strong>What happens next?</strong><p>Submit your preferred schedule, then visit My bookings to see the request status.</p></div>
            <Link to="/bookings" className="booking-create__history-link">View my bookings →</Link>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default BookingCreatePage
