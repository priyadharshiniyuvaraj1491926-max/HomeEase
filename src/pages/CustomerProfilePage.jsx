import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import '../styles/customer-profile.css'

function getInitials(name) {
  return (name || 'HomeEase Customer')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

function CustomerProfilePage() {
  const { user, saveProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const displayName = user?.name?.trim() || 'HomeEase customer'
  const accountType = user?.role === 'admin' ? 'Administrator' : 'Customer'

  async function handleSubmit(event) {
    event.preventDefault()
    const normalized = name.trim()
    if (!normalized || normalized.length > 100) {
      setError('Name must be between 1 and 100 characters.')
      return
    }
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      await saveProfile({ name: normalized })
      setName(normalized)
      setEditing(false)
      setSaved(true)
    } catch (requestError) {
      setError(requestError.message || 'Unable to save your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function cancelEditing() {
    setName(user?.name || '')
    setError('')
    setEditing(false)
  }

  return (
    <main className="customer-profile" id="main-content">
      <div className="customer-profile__content">
        <div className="customer-profile__heading">
          <div>
            <p className="customer-profile__eyebrow">MY ACCOUNT</p>
            <h1>Your profile</h1>
            <p className="customer-profile__intro">Your details, your home, all in one place.</p>
          </div>
          <Link className="customer-profile__back-link" to="/dashboard">← Back to dashboard</Link>
        </div>

        <section className="customer-profile__hero" aria-label="Profile overview">
          <div className="customer-profile__avatar" aria-hidden="true">{getInitials(displayName)}</div>
          <div className="customer-profile__identity">
            <span className="customer-profile__welcome">WELCOME TO HOME EASE</span>
            <h2>{displayName}</h2>
            <p>{user?.email || 'Email not available'}</p>
          </div>
          <div className="customer-profile__hero-meta">
            <span className="customer-profile__status"><span /> Signed in</span>
            <span className="customer-profile__role">{accountType}</span>
          </div>
        </section>

        <div className="customer-profile__layout">
          <section className="customer-profile__main-card" aria-labelledby="profile-details-title">
            <div className="customer-profile__section-heading">
              <div>
                <span className="customer-profile__section-kicker">PERSONAL DETAILS</span>
                <h2 id="profile-details-title">Profile information</h2>
                <p>Keep your account details up to date.</p>
              </div>
              {!editing && (
                <button className="customer-profile__button customer-profile__button--outline" type="button" onClick={() => { setName(user?.name || ''); setEditing(true); setSaved(false) }}>
                  Edit details
                </button>
              )}
            </div>

            {error && <p className="customer-profile__errors" role="alert">{error}</p>}

            {!editing ? (
              <dl className="customer-profile__details">
                <div className="customer-profile__detail">
                  <dt>Full name</dt>
                  <dd>{displayName}</dd>
                </div>
                <div className="customer-profile__detail">
                  <dt>Email address</dt>
                  <dd>{user?.email || 'Not available'}</dd>
                  <span className="customer-profile__field-hint">Used to sign in to HomeEase</span>
                </div>
                <div className="customer-profile__detail">
                  <dt>Account type</dt>
                  <dd>{accountType}</dd>
                </div>
              </dl>
            ) : (
              <form className="customer-profile__form" noValidate onSubmit={handleSubmit}>
                <div className="customer-profile__field">
                  <label htmlFor="profile-name">Full name</label>
                  <input id="profile-name" name="name" type="text" autoComplete="name" maxLength={100}
                    required value={name} onChange={(event) => setName(event.target.value)} />
                  <span className="customer-profile__field-hint">This is how your name appears on your account.</span>
                </div>
                <div className="customer-profile__field">
                  <label htmlFor="profile-email">Email address</label>
                  <input id="profile-email" name="email" type="email" value={user?.email || ''} readOnly />
                  <span className="customer-profile__field-hint">Your sign-in email cannot be changed here.</span>
                </div>
                <div className="customer-profile__actions">
                  <button className="customer-profile__button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
                  <button className="customer-profile__cancel" type="button" onClick={cancelEditing} disabled={saving}>Cancel</button>
                </div>
              </form>
            )}
            {saved && <p className="customer-profile__save-status" role="status">✓ Your profile has been updated successfully.</p>}
          </section>

          <aside className="customer-profile__side">
            <section className="customer-profile__side-card">
              <span className="customer-profile__side-icon" aria-hidden="true">⌑</span>
              <h2>Account access</h2>
              <p>You are signed in to your HomeEase account. Your email address is used as your sign-in identifier.</p>
              <div className="customer-profile__side-row"><span>Account type</span><strong>{accountType}</strong></div>
              <div className="customer-profile__side-row"><span>Status</span><strong className="customer-profile__active">Active session</strong></div>
            </section>
            <section className="customer-profile__side-card customer-profile__help-card">
              <span className="customer-profile__side-icon" aria-hidden="true">⌂</span>
              <h2>Make home feel easier</h2>
              <p>Find a service or check the progress of your home bookings.</p>
              <Link to="/services">Explore services <span aria-hidden="true">→</span></Link>
              <Link to="/bookings">View my bookings <span aria-hidden="true">→</span></Link>
            </section>
          </aside>
        </div>
        <Link className="customer-profile__services-link" to="/services">Find a service for your home <span aria-hidden="true">→</span></Link>
      </div>
    </main>
  )
}

export default CustomerProfilePage
