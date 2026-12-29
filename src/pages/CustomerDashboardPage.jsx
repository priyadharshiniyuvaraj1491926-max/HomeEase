import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import { getCustomerBookings } from '../api/bookings.js'
import '../styles/customer-dashboard.css'

function CustomerDashboardPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getCustomerBookings()
      .then((result) => { if (active) setBookings(result.bookings || []) })
      .catch(() => { if (active) setError('Booking information is temporarily unavailable.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const upcoming = bookings.filter((booking) =>
    !['completed', 'cancelled'].includes(String(booking.status).toLowerCase()),
  )

  return (
    <main className="customer-dashboard" id="main-content">
      <div className="customer-dashboard__content">
        <section className="customer-dashboard__intro" aria-labelledby="customer-dashboard-title">
          <p className="customer-dashboard__eyebrow"><span aria-hidden="true">✳</span> Your HomeEase space</p>
          <h1 id="customer-dashboard-title">Welcome back, {user?.name || 'there'}.</h1>
          <p className="customer-dashboard__lead">Here is the latest activity on your home services.</p>
        </section>
        {error && <p role="alert">{error}</p>}
        <section className="customer-dashboard__overview" aria-labelledby="dashboard-overview-title">
          <div className="customer-dashboard__section-heading">
            <div><p className="customer-dashboard__section-label">Your overview</p><h2 id="dashboard-overview-title">Your account at a glance</h2></div>
            <Link className="customer-dashboard__browse-link" to="/services">Explore services <span aria-hidden="true">→</span></Link>
          </div>
          <div className="customer-dashboard__cards">
            <article className="customer-dashboard__card"><span className="customer-dashboard__card-number">01</span><h3>Upcoming bookings</h3><p>{loading ? 'Loading…' : upcoming.length}</p><Link to="/bookings">View bookings</Link></article>
            <article className="customer-dashboard__card"><span className="customer-dashboard__card-number">02</span><h3>Booking history</h3><p>{loading ? 'Loading…' : bookings.length} total bookings</p><Link to="/bookings">See booking history</Link></article>
            <article className="customer-dashboard__card"><span className="customer-dashboard__card-number">03</span><h3>Your details</h3><p>{user?.email}</p><Link to="/profile">Manage profile</Link></article>
          </div>
        </section>
      </div>
    </main>
  )
}

export default CustomerDashboardPage
