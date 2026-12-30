import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, requestJson } from '../api/requestJson.js'
import { EmptyState, ErrorState, LoadingState } from '../components/FeedbackStates.jsx'
import '../styles/services.css'

const categoryIcons = {
  cleaning: '✦', plumbing: '⌁', electrical: '⌂', painting: '▧',
  'appliance-repair': '⌁', 'pest-control': '✳', gardening: '✿',
  carpentry: '▤', laundry: '◌', 'water-purifier': '◉',
  'kitchen-care': '♨', 'bathroom-care': '❋', 'moving-shifting': '⇢',
  'home-security': '◇', 'smart-home': '⌘', 'car-care': '✧',
}

function isService(value) {
  return value !== null && typeof value === 'object' &&
    Number.isInteger(value.id) && typeof value.name === 'string' &&
    typeof value.slug === 'string' && typeof value.short_description === 'string' &&
    typeof value.price === 'number' && Number.isInteger(value.duration_minutes) &&
    typeof value.category_name === 'string' && typeof value.category_slug === 'string'
}

function isCatalogueResponse(value) {
  return value !== null && typeof value === 'object' &&
    Array.isArray(value.services) && typeof value.count === 'number' &&
    value.services.every(isService)
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(price)
}

function formatDuration(minutes) {
  if (minutes < 60) return minutes + ' mins'
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return hours + ' hr' + (hours > 1 ? 's' : '') + (remaining ? ' ' + remaining + ' mins' : '')
}

function ServiceCard({ service }) {
  const icon = categoryIcons[service.category_slug] || '⌂'
  return (
    <li className="service-card">
      <div className="service-card__topline">
        <span className="service-card__icon" aria-hidden="true">{icon}</span>
        <span className="service-card__category">{service.category_name}</span>
      </div>
      <h2>{service.name}</h2>
      <p className="service-card__description">{service.short_description}</p>
      <div className="service-card__bottom">
        <div><span className="service-card__price-label">Starting at</span><p className="service-card__price">{formatPrice(service.price)}</p></div>
        <span className="service-card__duration">◷ {formatDuration(service.duration_minutes)}</span>
      </div>
      <Link className="service-card__book" to={'/services/' + service.id + '/book'} state={{ serviceName: service.name }}>
        Book this service <span aria-hidden="true">→</span>
      </Link>
    </li>
  )
}

function ServicesPage() {
  const [searchText, setSearchText] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('name')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [categories, setCategories] = useState([])
  const [attempt, setAttempt] = useState(0)
  const [services, setServices] = useState([])
  const [count, setCount] = useState(0)
  const [status, setStatus] = useState('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    requestJson('/services/api/categories')
      .then((response) => {
        if (active && Array.isArray(response?.categories)) setCategories(response.categories)
      })
      .catch(() => { if (active) setCategories([]) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (selectedCategory) params.set('category', selectedCategory)
    params.set('sort', sort)
    setStatus('loading')
    setErrorMessage('')

    async function loadServices() {
      try {
        const response = await requestJson('/services/api?' + params)
        if (!isCatalogueResponse(response)) throw new TypeError('Unexpected service catalogue response.')
        if (!active) return
        setServices(response.services)
        setCount(response.count)
        setStatus(response.services.length === 0 ? 'empty' : 'ready')
      } catch (requestError) {
        if (!active) return
        if (requestError instanceof ApiError) {
          setErrorMessage('The service catalogue returned an error (HTTP ' + requestError.status + ').')
        } else if (requestError instanceof TypeError || requestError instanceof SyntaxError) {
          setErrorMessage('The service catalogue could not be loaded. Check your connection and try again.')
        } else {
          throw requestError
        }
        setStatus('error')
      }
    }
    void loadServices()
    return () => { active = false }
  }, [attempt, query, selectedCategory, sort])

  function handleSearch(event) {
    event.preventDefault()
    setQuery(searchText.trim().slice(0, 100))
  }

  return (
    <main className="services-page" id="main-content">
      <div className="services-page__content">
        <section className="services-hero" aria-labelledby="services-title">
          <div className="services-hero__copy">
            <p className="services-intro__eyebrow">THE HOMEEASE SERVICE COLLECTION</p>
            <h1 id="services-title">Good care for<br /><em>every corner of home.</em></h1>
            <p>Explore home services in one place. Compare indicative starting prices, check estimated time and send a booking request when you are ready.</p>
            <div className="services-hero__facts"><span>✦ 16 service categories</span><span>✦ 40+ ways to get help</span><span>✦ Simple booking requests</span></div>
          </div>
          <div className="services-hero__art" aria-hidden="true">
            <div className="services-hero__art-circle" />
            <div className="services-hero__art-card"><span>⌂</span><strong>A little help<br />goes a long way.</strong><small>Home care, all in one place.</small></div>
            <div className="services-hero__art-stamp">HOMEEASE<br /><b>✳</b><br />MADE SIMPLE</div>
          </div>
        </section>

        <section className="services-browser" aria-label="Find a home service">
          <div className="services-browser__heading"><div><p className="services-intro__eyebrow">FIND YOUR SERVICE</p><h2>What can we help with?</h2></div><span>Browse the collection</span></div>
          <form className="services-filters" onSubmit={handleSearch}>
            <div className="services-filters__field"><label htmlFor="services-search">Search services</label><input id="services-search" name="q" type="search" placeholder="Try “AC service” or “cleaning”" maxLength={100} value={searchText} onChange={(event) => setSearchText(event.target.value)} /></div>
            <div className="services-filters__field"><label htmlFor="services-sort">Sort by</label><select id="services-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="name">Name</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="duration">Shortest duration</option></select></div>
            <button type="submit">Search services <span aria-hidden="true">→</span></button>
          </form>
          {categories.length > 0 && <div className="category-filters" aria-label="Filter by category">
            <button type="button" className={!selectedCategory ? 'category-filter category-filter--active' : 'category-filter'} aria-pressed={!selectedCategory} onClick={() => setSelectedCategory('')}>All services</button>
            {categories.map((category) => <button type="button" key={category.slug} className={selectedCategory === category.slug ? 'category-filter category-filter--active' : 'category-filter'} aria-pressed={selectedCategory === category.slug} onClick={() => setSelectedCategory(category.slug)}><span aria-hidden="true">{categoryIcons[category.slug] || '⌂'}</span>{category.name}<small>{category.service_count}</small></button>)}
          </div>}
        </section>

        <section className="services-results" aria-label="Service results" aria-busy={status === 'loading'}>
          {status === 'loading' && <LoadingState label="Loading services..." />}
          {status === 'error' && <ErrorState message={errorMessage} onRetry={() => setAttempt((current) => current + 1)} />}
          {status === 'empty' && <EmptyState title={query || selectedCategory ? 'No matching services' : 'No services available'} message="Try another search or choose a different category." />}
          {status === 'ready' && <>
            <div className="services-results__heading"><p className="services-results__count"><strong>{count}</strong> {count === 1 ? 'service' : 'services'} to make home life easier</p><span>Prices shown in INR</span></div>
            <ul className="services-grid">{services.map((service) => <ServiceCard key={service.id} service={service} />)}</ul>
            <p className="services-price-note">Prices are indicative starting prices in INR. Final cost may vary based on location, materials and the work required.</p>
          </>}
        </section>
      </div>
    </main>
  )
}

export default ServicesPage
