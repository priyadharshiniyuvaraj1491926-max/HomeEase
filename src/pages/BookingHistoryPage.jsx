import { Link } from 'react-router-dom'
import '../styles/booking-history.css'

function BookingHistoryPage() {
  return (
    <main className="booking-history" id="main-content">
      <div className="booking-history__content">
        <p className="booking-history__eyebrow">Customer account</p>
        <h1>Booking history</h1>
        <p className="booking-history__intro">
          Review your upcoming and past home-service bookings in one place.
        </p>

        <section
          className="booking-history__pending"
          role="status"
          aria-labelledby="booking-history-pending-title"
        >
          <span className="booking-history__icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="11.5" />
              <path d="M16 9v7l4.5 2.5" />
            </svg>
          </span>
          <div>
            <h2 id="booking-history-pending-title">
              Booking history is not connected yet
            </h2>
            <p>
              No booking records are shown because a booking-history API is not
              available yet.
            </p>
          </div>
        </section>

        <Link className="booking-history__services-link" to="/services">
          Browse available services
        </Link>
      </div>
    </main>
  )
}

export default BookingHistoryPage
