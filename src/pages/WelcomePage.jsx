import { Link } from 'react-router-dom'
import '../styles/welcome.css'

const featuredServices = [
  { icon: '✦', name: 'Deep home cleaning', detail: 'A fresh start for every room', price: 'From ₹1,499' },
  { icon: '⌁', name: 'Plumbing repairs', detail: 'Quick help for everyday leaks', price: 'From ₹299' },
  { icon: '⌂', name: 'Electrical work', detail: 'Safer fixes around your home', price: 'From ₹199' },
  { icon: '❋', name: 'Appliance service', detail: 'Care for the essentials you use', price: 'From ₹499' },
]

const categories = [
  ['✧', 'Cleaning'], ['⌁', 'Plumbing'], ['⌂', 'Electrical'],
  ['▧', 'Appliance repair'], ['❋', 'Pest control'], ['✿', 'Gardening'],
]

function WelcomePage() {
  return (
    <div className="welcome-page" id="home">
      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow"><span className="eyebrow__dot" aria-hidden="true" /> HOME SERVICES, MADE SIMPLE</p>
            <h1 id="hero-title">A happier home<br /><span>starts with a little ease.</span></h1>
            <p className="hero__description">
              From everyday fixes to the bigger jobs, find helpful home services,
              see clear starting prices and request a booking in just a few steps.
            </p>
            <div className="hero__actions">
              <Link className="button button--primary" to="/services">Explore all services <span className="button__arrow" aria-hidden="true">→</span></Link>
              <a className="button button--quiet" href="#how-it-works">How it works</a>
            </div>
            <div className="hero__trust"><span>✓ Easy to explore</span><span>✓ Clear starting prices</span><span>✓ Simple booking requests</span></div>
          </div>
          <div className="hero-art" aria-label="HomeEase service highlights">
            <div className="hero-art__orb hero-art__orb--one" />
            <div className="hero-art__orb hero-art__orb--two" />
            <div className="hero-art__panel">
              <div className="hero-art__panel-top"><span className="hero-art__brand-mark">⌂</span><span>YOUR HOME, IN GOOD HANDS</span><span className="hero-art__spark">✳</span></div>
              <div className="hero-art__room">
                <div className="hero-art__window"><i /><i /></div>
                <div className="hero-art__plant"><i /><i /><i /><b /></div>
                <div className="hero-art__sofa"><i /><i /></div>
                <div className="hero-art__table" />
                <div className="hero-art__rug" />
              </div>
              <div className="hero-art__floating-card">
                <span className="hero-art__floating-icon">✦</span>
                <span><strong>Home care, simplified</strong><small>Find a service that fits your day</small></span>
                <span className="hero-art__floating-arrow">↗</span>
              </div>
            </div>
            <div className="hero-art__caption"><span>✳</span> More time for what matters.</div>
          </div>
        </section>

        <section className="category-strip" aria-label="Popular service categories">
          <div className="category-strip__heading"><span>FIND THE RIGHT HELP</span><p>Care for every corner of home</p></div>
          <div className="category-strip__items">
            {categories.map(([icon, name]) => <Link key={name} to="/services" className="category-pill"><span aria-hidden="true">{icon}</span>{name}<b aria-hidden="true">↗</b></Link>)}
          </div>
        </section>

        <section className="featured-section" aria-labelledby="featured-title">
          <div className="section-heading">
            <div><p className="eyebrow">A GOOD PLACE TO START</p><h2 id="featured-title">Popular services,<br /><em>thoughtfully brought together.</em></h2></div>
            <Link className="text-link" to="/services">View all services <span aria-hidden="true">→</span></Link>
          </div>
          <div className="featured-grid">
            {featuredServices.map((service, index) => (
              <article className={`featured-card featured-card--${index + 1}`} key={service.name}>
                <span className="featured-card__icon" aria-hidden="true">{service.icon}</span>
                <p className="featured-card__number">0{index + 1} / HOME CARE</p>
                <h3>{service.name}</h3>
                <p className="featured-card__detail">{service.detail}</p>
                <span className="featured-card__price">{service.price}</span>
                <Link to="/services" aria-label={`Explore ${service.name}`}>Explore service <span aria-hidden="true">↗</span></Link>
              </article>
            ))}
          </div>
        </section>

        <section className="how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="how-section__intro"><p className="eyebrow">A SIMPLE WAY FORWARD</p><h2 id="how-title">From to-do list<br /><em>to taken care of.</em></h2><p>Finding help for your home should feel straightforward. We keep the steps clear, from browsing to booking.</p></div>
          <div className="how-steps">
            <article><span>01</span><div><h3>Find what you need</h3><p>Browse categories or search for the service your home needs.</p></div></article>
            <article><span>02</span><div><h3>Choose a suitable time</h3><p>Open a service, pick a future date and time, and send your request.</p></div></article>
            <article><span>03</span><div><h3>Keep track in one place</h3><p>Sign in to view your booking history and manage eligible requests.</p></div></article>
          </div>
        </section>

        <section className="approach" id="approach" aria-labelledby="approach-title">
          <div className="approach__heading"><p className="eyebrow">THE HOMEEASE APPROACH</p><h2 id="approach-title">Less searching.<br /><span>More feeling at home.</span></h2></div>
          <div className="approach__content"><p>HomeEase brings everyday home services into one clear place. Compare service options, understand indicative starting prices and make a booking request without getting lost in the process.</p><Link className="button button--primary" to="/services">Find your service <span className="button__arrow" aria-hidden="true">→</span></Link></div>
        </section>

        <section className="welcome-note" aria-label="HomeEase service note">
          <span className="welcome-note__icon" aria-hidden="true">✳</span>
          <div><strong>A little more ease, every day.</strong><p>Browse the catalogue to see available services. Displayed prices are indicative starting prices; the final amount depends on the work required.</p></div>
          <Link to="/services">Browse services ↗</Link>
        </section>
      </main>
    </div>
  )
}

export default WelcomePage
