import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, requestJson } from '../api/requestJson.js'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/FeedbackStates.jsx'
import '../styles/services.css'

function isService(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    Number.isInteger(value.id) &&
    typeof value.name === 'string' &&
    typeof value.slug === 'string' &&
    typeof value.short_description === 'string' &&
    typeof value.price === 'number' &&
    Number.isInteger(value.duration_minutes) &&
    typeof value.category_name === 'string' &&
    typeof value.category_slug === 'string'
  )
}

function isCatalogueResponse(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    Array.isArray(value.services) &&
    typeof value.count === 'number' &&
    value.services.every(isService)
  )
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

function ServiceCard({ service }) {
  return (
    <li className="service-card">
      <p className="service-card__category">{service.category_name}</p>
      <h2>{service.name}</h2>
      {service.short_description && <p>{service.short_description}</p>}
      <p className="service-card__price">{formatPrice(service.price)}</p>
      <p className="service-card__duration">
        Duration: {service.duration_minutes >= 60
          ? `${Math.floor(service.duration_minutes / 60)} hr${service.duration_minutes >= 120 ? 's' : ''}${service.duration_minutes % 60 ? ` ${service.duration_minutes % 60} mins` : ''}`
          : `${service.duration_minutes} mins`}
      </p>
      <Link className="service-card__book" to={`/services/${service.id}/book`} state={{ serviceName: service.name }}>
        Book this service
      </Link>
    </li>
  )
}

function ServicesPage() {
  const [searchText, setSearchText] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('name')
  const [attempt, setAttempt] = useState(0)
  const [services, setServices] = useState([])
  const [count, setCount] = useState(0)
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    params.set('sort', sort)

    setStatus('loading')
    setErrorMessage('')

    async function loadServices() {
      try {
        const response = await requestJson(`/services/api?${params}`)
        if (!isCatalogueResponse(response)) {
          throw new TypeError('Unexpected service catalogue response.')
        }
        if (!active) return

        setServices(response.services)
        setCount(response.count)
        setStatus(response.services.length === 0 ? 'empty' : 'ready')
      } catch (requestError) {
        if (!active) return

        if (requestError instanceof ApiError) {
          setErrorMessage(
            `The service catalogue returned an error (HTTP ${requestError.status}).`,
          )
        } else if (
          requestError instanceof TypeError ||
          requestError instanceof SyntaxError
        ) {
          setErrorMessage(
            'The service catalogue could not be loaded. Check your connection and try again.',
          )
        } else {
          throw requestError
        }

        setStatus('error')
      }
    }

    void loadServices()
    return () => {
      active = false
    }
  }, [attempt, query, sort])

  function handleSearch(event) {
    event.preventDefault()
    setQuery(searchText.trim().slice(0, 100))
  }

  return (
    <main className="services-page" id="main-content">
      <div className="services-page__content">
        <section className="services-intro" aria-labelledby="services-title">
          <p className="services-intro__eyebrow">HomeEase catalogue</p>
          <h1 id="services-title">Browse available services</h1>
          <p>
            Explore home services with clear starting prices and estimated
            durations. Choose a service to continue to booking.
          </p>
        </section>

        <form className="services-filters" onSubmit={handleSearch}>
          <div className="services-filters__field">
            <label htmlFor="services-search">Search services</label>
            <input
              id="services-search"
              name="q"
              type="search"
              maxLength={100}
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
          </div>
          <div className="services-filters__field">
            <label htmlFor="services-sort">Sort by</label>
            <select
              id="services-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="name">Name</option>
              <option value="price_low">Price: low to high</option>
              <option value="price_high">Price: high to low</option>
              <option value="duration">Shortest duration</option>
            </select>
          </div>
          <button type="submit">Search</button>
        </form>

        <section
          className="services-results"
          aria-label="Service results"
          aria-busy={status === 'loading'}
        >
          {status === 'loading' && <LoadingState label="Loading services..." />}
          {status === 'error' && (
            <ErrorState
              message={errorMessage}
              onRetry={() => setAttempt((current) => current + 1)}
            />
          )}
          {status === 'empty' && (
            <EmptyState
              title={query ? 'No matching services' : 'No services available'}
              message={
                query
                  ? 'Try a different search.'
                  : 'The catalogue has no active services yet. Please check back soon.'
              }
            />
          )}
          {status === 'ready' && (
            <>
              <p className="services-results__count">
                {count} {count === 1 ? 'service' : 'services'} available
              </p>
              <ul className="services-grid">
                {services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </ul>
              <p className="services-price-note">
                Prices shown are indicative starting prices in INR. Final cost
                may vary based on the work required.
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

export default ServicesPage
