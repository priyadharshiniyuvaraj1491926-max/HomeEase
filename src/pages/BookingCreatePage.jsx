import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { createCustomerBooking } from '../api/bookings.js'
import '../styles/customer-profile.css'

function localDateTimeMinimum() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

function BookingCreatePage() {
  const { serviceId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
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
    <main className="customer-profile" id="main-content">
      <div className="customer-profile__content">
        <p className="customer-profile__eyebrow">HomeEase booking</p>
        <h1>Request a service</h1>
        <p className="customer-profile__intro">Choose a suitable date and time for {location.state?.serviceName || 'your selected service'}.</p>
        <section className="customer-profile__editor" aria-labelledby="booking-create-title">
          <h2 id="booking-create-title">{location.state?.serviceName || 'Selected service'}</h2>
          {error && <p className="customer-profile__errors" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="customer-profile__field">
              <label htmlFor="booking-date">Preferred date and time</label>
              <input id="booking-date" name="scheduledAt" type="datetime-local"
                min={localDateTimeMinimum()} required value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)} />
            </div>
            <div className="customer-profile__actions">
              <button className="customer-profile__button" type="submit" disabled={submitting}>
                {submitting ? 'Submitting…' : 'Confirm booking request'}
              </button>
              <Link className="customer-profile__cancel" to="/services">Back to services</Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}

export default BookingCreatePage
