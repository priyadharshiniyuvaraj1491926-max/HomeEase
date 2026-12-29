import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelCustomerBooking, getCustomerBookings } from '../api/bookings.js'
import '../styles/booking-history.css'

function formatBookingDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function BookingHistoryPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState(null)

  async function loadBookings() {
    setLoading(true)
    setError('')
    try {
      const result = await getCustomerBookings()
      if (!result || !Array.isArray(result.bookings)) throw new Error('Unexpected booking response.')
      setBookings(result.bookings)
    } catch (requestError) {
      setBookings([])
      setError(requestError.message || 'We could not load your bookings. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadBookings() }, [])

  async function handleCancel(id) {
    setActionId(id)
    setError('')
    try {
      await cancelCustomerBooking(id)
      await loadBookings()
    } catch (requestError) {
      setError(requestError.message || 'This booking could not be cancelled.')
    } finally {
      setActionId(null)
    }
  }

  return (
    <main className="booking-history" id="main-content">
      <div className="booking-history__content">
        <p className="booking-history__eyebrow">Customer account</p>
        <h1>Booking history</h1>
        <p className="booking-history__intro">View the bookings associated with your signed-in HomeEase account.</p>
        {loading && <p className="booking-history__feedback" role="status">Loading booking history…</p>}
        {error && <p className="booking-history__feedback booking-history__feedback--error" role="alert">{error}</p>}
        {!loading && !error && bookings.length === 0 && (
          <section className="booking-history__empty" role="status"><h2>No bookings yet</h2><p>Your confirmed service requests will appear here.</p><Link to="/services">Explore services</Link></section>
        )}
        {!loading && bookings.length > 0 && (
          <section className="booking-history__results" aria-labelledby="booking-results-title">
            <div className="booking-history__results-heading"><h2 id="booking-results-title">Your bookings</h2><span>{bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}</span></div>
            <ul className="booking-history__list">
              {bookings.map((booking) => (
                <li className="booking-history__item" key={booking.id}>
                  <div className="booking-history__item-main">
                    <h3>{booking.service_name || `Service #${booking.service_id}`}</h3>
                    <p>{formatBookingDate(booking.scheduled_at)}</p>
                    <p>Booking #{booking.id}</p>
                  </div>
                  <div>
                    <span className={`booking-history__status booking-history__status--${String(booking.status || 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '')}`}>{booking.status || 'Status unavailable'}</span>
                    {!['completed', 'cancelled'].includes(String(booking.status).toLowerCase()) && (
                      <button type="button" disabled={actionId === booking.id} onClick={() => handleCancel(booking.id)}>
                        {actionId === booking.id ? 'Cancelling…' : 'Cancel booking'}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        <Link className="booking-history__services-link" to="/services">Browse available services</Link>
      </div>
    </main>
  )
}

export default BookingHistoryPage
