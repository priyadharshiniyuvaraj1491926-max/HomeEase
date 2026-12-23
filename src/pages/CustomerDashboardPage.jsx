import { Link } from 'react-router-dom'
import '../styles/customer-dashboard.css'

const dashboardSections = [
  {
    number: '01',
    title: 'Upcoming care',
    message:
      'Your upcoming services will appear here once booking information is connected.',
  },
  {
    number: '02',
    title: 'Booking history',
    message:
      'Past visits and booking details aren’t available in the dashboard yet.',
  },
  {
    number: '03',
    title: 'Your details',
    message:
      'Customer profile information will be shown here when account data is connected.',
  },
]

function CustomerDashboardPage() {
  return (
    <main className="customer-dashboard" id="main-content">
      <div className="customer-dashboard__content">
        <section
          className="customer-dashboard__intro"
          aria-labelledby="customer-dashboard-title"
        >
          <p className="customer-dashboard__eyebrow">
            <span aria-hidden="true">✳</span> Your HomeEase space
          </p>
          <h1 id="customer-dashboard-title">Your home, at a glance.</h1>
          <p className="customer-dashboard__lead">
            A calmer place to keep track of the care your home needs.
          </p>
        </section>

        <section
          className="customer-dashboard__notice"
          aria-labelledby="dashboard-data-title"
        >
          <span className="customer-dashboard__notice-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M5 15.5 16 6l11 9.5V27H5V15.5Z" />
              <path d="M12.5 27v-8h7v8" />
            </svg>
          </span>
          <div>
            <h2 id="dashboard-data-title">
              Your dashboard is taking shape
            </h2>
            <p>
              Customer profile and booking information aren’t connected yet.
              Nothing has been added or assumed here.
            </p>
          </div>
          <span className="customer-dashboard__status">In progress</span>
        </section>

        <section
          className="customer-dashboard__overview"
          aria-labelledby="dashboard-overview-title"
        >
          <div className="customer-dashboard__section-heading">
            <div>
              <p className="customer-dashboard__section-label">Your overview</p>
              <h2 id="dashboard-overview-title">A little more ease, soon.</h2>
            </div>
            <Link className="customer-dashboard__browse-link" to="/services">
              Explore services <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="customer-dashboard__cards">
            {dashboardSections.map((section) => (
              <article className="customer-dashboard__card" key={section.title}>
                <span className="customer-dashboard__card-number">
                  {section.number}
                </span>
                <h3>{section.title}</h3>
                <p>{section.message}</p>
              </article>
            ))}
          </div>
        </section>

        <p className="customer-dashboard__footnote">
          This preview doesn’t display customer or booking data.
        </p>
      </div>
    </main>
  )
}

export default CustomerDashboardPage
