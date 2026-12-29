import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import '../styles/customer-profile.css'

function CustomerProfilePage() {
  const { user, saveProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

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
        <p className="customer-profile__eyebrow">Customer account</p>
        <h1>Your profile</h1>
        <p className="customer-profile__intro">View and manage your HomeEase account details.</p>
        {!editing ? (
          <section className="customer-profile__pending" aria-labelledby="profile-details-title">
            <h2 id="profile-details-title">Account details</h2>
            <dl>
              <dt>Full name</dt><dd>{user?.name}</dd>
              <dt>Email address</dt><dd>{user?.email}</dd>
              <dt>Account type</dt><dd>{user?.role === 'admin' ? 'Administrator' : 'Customer'}</dd>
            </dl>
            <button className="customer-profile__button" type="button" onClick={() => setEditing(true)}>Edit profile</button>
          </section>
        ) : (
          <section className="customer-profile__editor" aria-labelledby="profile-editor-title">
            <h2 id="profile-editor-title">Edit profile</h2>
            <p className="customer-profile__notice">Your email address is kept as your sign-in identifier.</p>
            {error && <p className="customer-profile__errors" role="alert">{error}</p>}
            <form noValidate onSubmit={handleSubmit}>
              <div className="customer-profile__field">
                <label htmlFor="profile-name">Full name</label>
                <input id="profile-name" name="name" type="text" autoComplete="name" maxLength={100}
                  required value={name} onChange={(event) => setName(event.target.value)} />
              </div>
              <div className="customer-profile__field">
                <label htmlFor="profile-email">Email address</label>
                <input id="profile-email" name="email" type="email" value={user?.email || ''} readOnly />
              </div>
              <div className="customer-profile__actions">
                <button className="customer-profile__button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
                <button className="customer-profile__cancel" type="button" onClick={cancelEditing}>Cancel</button>
              </div>
            </form>
          </section>
        )}
        {saved && <p className="customer-profile__save-status" role="status">Profile updated successfully.</p>}
        <Link className="customer-profile__services-link" to="/services">Browse available services</Link>
      </div>
    </main>
  )
}

export default CustomerProfilePage
