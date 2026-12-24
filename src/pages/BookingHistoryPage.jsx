import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCustomerBookings } from '../api/bookings.js'
import '../styles/booking-history.css'

function formatBookingDate(value) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function BookingHistoryPage() {
  const [email, setEmail] = useState('')
  const [bookings, setBookings] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setHasSearched(false)

    try {
      const result = await getCustomerBookings(email)
      if (!result || !Array.isArray(result.bookings)) {
        throw new Error('The booking service returned an unexpected response.')
      }
      setBookings(result.bookings)
      setHasSearched(true)
    } catch (requestError) {
      setBookings([])
      setError(
        requestError instanceof TypeError
          ? requestError.message
          : 'We could not load bookings right now. Please check the email address and try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="booking-history" id="main-content">
      <div className="booking-history__content">
        <p className="booking-history__eyebrow">Customer account</p>
        <h1>Booking history</h1>
        <p className="booking-history__intro">
          Look up the bookings currently recorded for your email address.
        </p>

        <section className="booking-history__lookup" aria-labelledby="booking-lookup-title">
          <h2 id="booking-lookup-title">Find your bookings</h2>
          <form className="booking-history__form" onSubmit={handleSubmit}>
            <label htmlFor="booking-history-email">Email address</label>
            <div className="booking-history__form-row">
              <input
                id="booking-history-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Loading…' : 'View bookings'}
              </button>
            </div>
          </form>
          <p className="booking-history__security-note">
            Note: the current backend filters bookings by email but does not yet verify
            a signed-in customer. Use this lookup only with test data until authentication
            and customer ownership checks are enabled.
          </p>
        </section>

        {loading && (
          <p className="booking-history__feedback" role="status">
            Loading booking history…
          </p>
        )}

        {error && (
          <p className="booking-history__feedback booking-history__feedback--error" role="alert">
            {error}
          </p>
        )}

        {hasSearched && !loading && !error && bookings.length === 0 && (
          <section className="booking-history__empty" role="status">
            <h2>No bookings found</h2>
            <p>There are no booking records for this email address yet.</p>
          </section>
        )}

        {hasSearched && bookings.length > 0 && (
          <section className="booking-history__results" aria-labelledby="booking-results-title">
            <div className="booking-history__results-heading">
              <h2 id="booking-results-title">Your bookings</h2>
              <span>{bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}</span>
            </div>
            <ul className="booking-history__list">
              {bookings.map((booking) => (
                <li className="booking-history__item" key={booking.id}>
                  <div className="booking-history__item-main">
                    <h3>{booking.service_name || `Service #${booking.service_id}`}</h3>
                    <p>{formatBookingDate(booking.scheduled_at)}</p>
                    <p>Booking #{booking.id}</p>
                  </div>
                  <span className={`booking-history__status booking-history__status--${String(booking.status || 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '')}`}>
                    {booking.status || 'Status unavailable'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link className="booking-history__services-link" to="/services">
          Browse available services
        </Link>
      </div>
    </main>
  )
}

export default BookingHistoryPage
