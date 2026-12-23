import { useState } from 'react'
import { Link } from 'react-router-dom'
import AccountPageLayout from '../components/AccountPageLayout.jsx'
import { validateCredentials } from '../forms/validateCredentials.js'
import '../styles/credential-form.css'

function RegistrationPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validateCredentials(event.currentTarget)
    setErrors(nextErrors)
    setSubmitted(false)
    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setSubmitted(true)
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
  }

  return (
    <AccountPageLayout
      eyebrow="Your HomeEase account"
      title="Create an account"
      introduction="Use your email address and a password to get started."
    >
      <p className="account-card__notice">
        Account creation is not connected yet. Submitting this form will not
        send your information.
      </p>

      {Object.keys(errors).length > 0 && (
        <div
          className="credential-form__errors"
          role="alert"
          aria-labelledby="registration-errors-title"
        >
          <h2 id="registration-errors-title">Check your details</h2>
          <ul>
            {errors.email && <li>Email address: {errors.email}</li>}
            {errors.password && <li>Password: {errors.password}</li>}
          </ul>
        </div>
      )}

      <form className="credential-form" noValidate onSubmit={handleSubmit}>
        <div className="credential-form__field">
          <label htmlFor="registration-email">Email address</label>
          <input
            id="registration-email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={
              errors.email ? 'registration-email-error' : undefined
            }
            onChange={() => clearError('email')}
            required
          />
          {errors.email && (
            <p className="credential-form__error" id="registration-email-error">
              {errors.email}
            </p>
          )}
        </div>

        <div className="credential-form__field">
          <label htmlFor="registration-password">Password</label>
          <div className="credential-form__password">
            <input
              id="registration-password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              autoComplete="new-password"
              aria-invalid={errors.password ? 'true' : undefined}
              aria-describedby={
                errors.password ? 'registration-password-error' : undefined
              }
              onChange={() => clearError('password')}
              required
            />
            <button
              className="credential-form__visibility"
              type="button"
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              onClick={() => setPasswordVisible((visible) => !visible)}
            >
              {passwordVisible ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && (
            <p
              className="credential-form__error"
              id="registration-password-error"
            >
              {errors.password}
            </p>
          )}
        </div>

        <button className="credential-form__submit" type="submit">
          Create account
        </button>
      </form>

      {submitted && (
        <p className="account-card__result" role="status">
          Registration is not available yet. No account was created.
        </p>
      )}

      <p className="account-card__return">
        <Link to="/">Return to HomeEase</Link>
      </p>
    </AccountPageLayout>
  )
}

export default RegistrationPage
