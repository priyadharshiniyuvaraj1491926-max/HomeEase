import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cancelCustomerBooking, getCustomerBookings } from '../api/bookings.js'
import '../styles/booking-history.css'

function formatBookingDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function BookingHistoryPage() {
  const location = useLocation()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState(null)
  const [filter, setFilter] = useState('all')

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

  const activeCount = bookings.filter((booking) => !['completed', 'cancelled'].includes(String(booking.status).toLowerCase())).length
  const completedCount = bookings.filter((booking) => String(booking.status).toLowerCase() === 'completed').length
  const cancelledCount = bookings.filter((booking) => String(booking.status).toLowerCase() === 'cancelled').length
  const visibleBookings = bookings.filter((booking) => {
    const status = String(booking.status || '').toLowerCase()
    if (filter === 'active') return !['completed', 'cancelled'].includes(status)
    if (filter === 'completed') return status === 'completed'
    if (filter === 'cancelled') return status === 'cancelled'
    return true
  })

  return (
    <main className="booking-history" id="main-content">
      <div className="booking-history__content">
        <header className="booking-history__header">
          <div>
            <p className="booking-history__eyebrow">MY HOME EASE ACCOUNT</p>
            <h1>My bookings</h1>
            <p className="booking-history__intro">All your home service requests, together in one place.</p>
          </div>
          <Link className="booking-history__new-link" to="/services">＋ Book a service</Link>
        </header>

        {location.state?.bookingCreated && <p className="booking-history__success" role="status">✓ Your service request was submitted. You can follow its status here.</p>}

        {!loading && !error && bookings.length > 0 && (
          <section className="booking-history__overview" aria-label="Booking overview">
            <div><span className="booking-history__overview-icon">◷</span><p>Active requests</p><strong>{activeCount}</strong></div>
            <div><span className="booking-history__overview-icon">✓</span><p>Completed</p><strong>{completedCount}</strong></div>
            <div><span className="booking-history__overview-icon">↺</span><p>Cancelled</p><strong>{cancelledCount}</strong></div>
          </section>
        )}

        <div className="booking-history__section-top">
          <div><span className="booking-history__section-kicker">YOUR ACTIVITY</span><h2>Booking history</h2></div>
          {!loading && !error && bookings.length > 0 && <span className="booking-history__total">{bookings.length} total</span>}
        </div>

        {loading && <p className="booking-history__feedback" role="status">Loading your bookings…</p>}
        {error && <div className="booking-history__error" role="alert"><strong>We couldn’t load your bookings</strong><p>{error}</p><button type="button" onClick={loadBookings}>Try again</button></div>}

        {!loading && !error && bookings.length === 0 && (
          <section className="booking-history__empty" role="status">
            <span className="booking-history__empty-icon" aria-hidden="true">⌂</span>
            <p className="booking-history__empty-kicker">A FRESH START</p>
            <h2>No bookings yet</h2>
            <p>When you request a home service, its schedule and status will show up here.</p>
            <Link to="/services">Explore home services →</Link>
          </section>
        )}

        {!loading && bookings.length > 0 && (
          <section className="booking-history__results" aria-label="Your bookings">
            <div className="booking-history__filters" aria-label="Filter bookings">
              {[
                ['all', 'All bookings'],
                ['active', 'Active'],
                ['completed', 'Completed'],
                ['cancelled', 'Cancelled'],
              ].map(([value, label]) => (
                <button key={value} type="button" className={filter === value ? 'is-active' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>
            {visibleBookings.length === 0 ? (
              <p className="booking-history__no-results">No {filter} bookings to show.</p>
            ) : (
              <ul className="booking-history__list">
                {visibleBookings.map((booking) => (
                  <li className="booking-history__item" key={booking.id}>
                    <div className="booking-history__item-icon" aria-hidden="true">⌂</div>
                    <div className="booking-history__item-main">
                      <h3>{booking.service_name || `Service #${booking.service_id}`}</h3>
                      <p><span aria-hidden="true">▦</span> {formatBookingDate(booking.scheduled_at)}</p>
                      <p>Booking #{booking.id}</p>
                    </div>
                    <div className="booking-history__item-actions">
                      <span className={`booking-history__status booking-history__status--${String(booking.status || 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '')}`}>{booking.status || 'Status unavailable'}</span>
                      {!['completed', 'cancelled'].includes(String(booking.status).toLowerCase()) && (
                        <button type="button" disabled={actionId === booking.id} onClick={() => handleCancel(booking.id)}>
                          {actionId === booking.id ? 'Cancelling…' : 'Cancel request'}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        <p className="booking-history__footnote">Need another service? <Link to="/services">Browse the HomeEase catalogue</Link>.</p>
      </div>
    </main>
  )
}

export default BookingHistoryPage
