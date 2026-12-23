import { Link } from 'react-router-dom'
import '../styles/not-found.css'

function NotFoundPage() {
  return (
    <div className="not-found">
      <main className="not-found__content" id="main-content">
        <p className="not-found__code">404 · Page not found</p>
        <h1>Looks like this page took a wrong turn.</h1>
        <p className="not-found__description">
          The address may have changed, or the page may not exist yet. Let’s
          take you back to HomeEase.
        </p>
        <Link className="not-found__link" to="/">
          Back to HomeEase <span aria-hidden="true">→</span>
        </Link>
      </main>
    </div>
  )
}

export default NotFoundPage
