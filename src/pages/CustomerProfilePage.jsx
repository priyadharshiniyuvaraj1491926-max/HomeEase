import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/customer-profile.css'

function CustomerProfilePage() {
  const [editing, setEditing] = useState(false)
  const [errors, setErrors] = useState({})
  const [savePending, setSavePending] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget
    const name = form.elements.namedItem('name')
    const email = form.elements.namedItem('email')
    const nextErrors = {}

    if (!name || !name.value.trim()) {
      nextErrors.name = 'Enter your name.'
    }

    if (!email || email.validity.valueMissing) {
      nextErrors.email = 'Enter your email address.'
    } else if (email.validity.typeMismatch) {
      nextErrors.email = 'Enter a valid email address.'
    }

    setErrors(nextErrors)
    setSavePending(false)
    if (Object.keys(nextErrors).length === 0) {
      setSavePending(true)
    }
  }

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
    setSavePending(false)
  }

  function cancelEditing() {
    setEditing(false)
    setErrors({})
    setSavePending(false)
  }

  return (
    <main className="customer-profile" id="main-content">
      <div className="customer-profile__content">
        <p className="customer-profile__eyebrow">Customer account</p>
        <h1>Your profile</h1>
        <p className="customer-profile__intro">
          View and manage your HomeEase account details.
        </p>

        {!editing ? (
          <>
            <section
              className="customer-profile__pending"
              role="status"
              aria-labelledby="customer-profile-pending-title"
            >
              <h2 id="customer-profile-pending-title">
                Profile details are not connected yet
              </h2>
              <p>
                No personal details are displayed. Profile viewing will be
                available when a verified account contract is in place.
              </p>
            </section>
            <button
              className="customer-profile__button"
              type="button"
              onClick={() => setEditing(true)}
            >
              Edit profile
            </button>
          </>
        ) : (
          <section
            className="customer-profile__editor"
            aria-labelledby="customer-profile-editor-title"
          >
            <h2 id="customer-profile-editor-title">Edit profile</h2>
            <p className="customer-profile__notice">
              This form is a frontend preview. The profile field contract and
              save operation are not connected.
            </p>

            {Object.keys(errors).length > 0 && (
              <div
                className="customer-profile__errors"
                role="alert"
                aria-labelledby="customer-profile-errors-title"
              >
                <h3 id="customer-profile-errors-title">Check your details</h3>
                <ul>
                  {errors.name && <li>Name: {errors.name}</li>}
                  {errors.email && <li>Email address: {errors.email}</li>}
                </ul>
              </div>
            )}

            <form noValidate onSubmit={handleSubmit}>
              <div className="customer-profile__field">
                <label htmlFor="profile-name">Full name</label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  aria-invalid={errors.name ? 'true' : undefined}
                  aria-describedby={
                    errors.name ? 'profile-name-error' : undefined
                  }
                  onChange={() => clearError('name')}
                />
                {errors.name && (
                  <p className="customer-profile__error" id="profile-name-error">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="customer-profile__field">
                <label htmlFor="profile-email">Email address</label>
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={errors.email ? 'true' : undefined}
                  aria-describedby={
                    errors.email ? 'profile-email-error' : undefined
                  }
                  onChange={() => clearError('email')}
                />
                {errors.email && (
                  <p
                    className="customer-profile__error"
                    id="profile-email-error"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="customer-profile__actions">
                <button className="customer-profile__button" type="submit">
                  Save changes
                </button>
                <button
                  className="customer-profile__cancel"
                  type="button"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
              </div>
            </form>

            {savePending && (
              <p className="customer-profile__save-status" role="status">
                Changes are not saved because profile updates are not
                connected. No information was sent.
              </p>
            )}
          </section>
        )}

        <Link className="customer-profile__services-link" to="/services">
          Browse available services
        </Link>
      </div>
    </main>
  )
}

export default CustomerProfilePage
