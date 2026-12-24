import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import BrandMark from './BrandMark.jsx'
import '../styles/app-shell.css'

function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <a className="app-shell__skip-link" href="#main-content">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="app-header__inner">
          <BrandMark />
          <button
            ref={menuButtonRef}
            className="app-menu-toggle"
            type="button"
            aria-label={
              mobileMenuOpen
                ? 'Close primary navigation'
                : 'Open primary navigation'
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span className="app-menu-toggle__icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
          <nav
            id="primary-navigation"
            className={`app-nav${mobileMenuOpen ? ' app-nav--open' : ''}`}
            aria-label="Primary navigation"
          >
            <NavLink
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              end
              to="/"
              onClick={closeMobileMenu}
            >
              Home
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              to="/services"
              onClick={closeMobileMenu}
            >
              Services
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              to="/dashboard"
              onClick={closeMobileMenu}
            >
              Dashboard
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              to="/profile"
              onClick={closeMobileMenu}
            >
              Profile
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              to="/bookings"
              onClick={closeMobileMenu}
            >
              Bookings
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              to="/login"
              onClick={closeMobileMenu}
            >
              Sign in
            </NavLink>
            <Link
              className="app-nav__link"
              to="/#approach"
              onClick={closeMobileMenu}
            >
              Our approach
            </Link>
          </nav>
        </div>
      </header>

      <div className="app-shell__content">
        <Outlet />
      </div>

      <footer className="app-footer">
        <div className="app-footer__inner">
          <BrandMark compact />
          <p>Thoughtfully made for the place you call home.</p>
          <span>© {new Date().getFullYear()} HomeEase</span>
        </div>
      </footer>
    </div>
  )
}

export default AppShell
