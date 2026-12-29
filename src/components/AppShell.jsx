import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import BrandMark from './BrandMark.jsx'
import '../styles/app-shell.css'

function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const menuButtonRef = useRef(null)
  const { pathname } = useLocation()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { setMobileMenuOpen(false) }, [pathname])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  function closeMobileMenu() { setMobileMenuOpen(false) }

  async function handleSignOut() {
    setSignOutError('')
    try {
      await signOut()
      closeMobileMenu()
      navigate('/', { replace: true })
    } catch {
      setSignOutError('Unable to sign out. Please try again.')
    }
  }

  return (
    <div className="app-shell">
      <a className="app-shell__skip-link" href="#main-content">Skip to main content</a>
      <header className="app-header">
        <div className="app-header__inner">
          <BrandMark />
          <button ref={menuButtonRef} className="app-menu-toggle" type="button"
            aria-label={mobileMenuOpen ? 'Close primary navigation' : 'Open primary navigation'}
            aria-expanded={mobileMenuOpen} aria-controls="primary-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}>
            <span className="app-menu-toggle__icon" aria-hidden="true"><span /><span /><span /></span>
          </button>
          <nav id="primary-navigation" className={`app-nav${mobileMenuOpen ? ' app-nav--open' : ''}`} aria-label="Primary navigation">
            <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} end to="/" onClick={closeMobileMenu}>Home</NavLink>
            <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} to="/services" onClick={closeMobileMenu}>Services</NavLink>
            {user && <>
              <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} to="/dashboard" onClick={closeMobileMenu}>Dashboard</NavLink>
              <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} to="/profile" onClick={closeMobileMenu}>Profile</NavLink>
              <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} to="/bookings" onClick={closeMobileMenu}>Bookings</NavLink>
              <button className="app-nav__logout" type="button" onClick={handleSignOut}>Sign out</button>
            </>}
            {!user && <>
              <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} to="/login" onClick={closeMobileMenu}>Sign in</NavLink>
              <NavLink className={({ isActive }) => `app-nav__link${isActive ? ' app-nav__link--active' : ''}`} to="/register" onClick={closeMobileMenu}>Create account</NavLink>
            </>}
            <Link className="app-nav__link" to="/#approach" onClick={closeMobileMenu}>Our approach</Link>
          </nav>
        </div>
      </header>
      {signOutError && <p className="app-shell__auth-error" role="alert">{signOutError}</p>}
      <div className="app-shell__content"><Outlet /></div>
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
