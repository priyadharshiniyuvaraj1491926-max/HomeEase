import { useState } from 'react'
import { Link } from 'react-router-dom'
import AccountPageLayout from '../components/AccountPageLayout.jsx'
import { validateCredentials } from '../forms/validateCredentials.js'
import '../styles/credential-form.css'

function LoginPage() {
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
      title="Sign in"
      introduction="Sign in to continue to HomeEase."
    >
      <p className="account-card__notice">
        Sign-in is not connected yet. Submitting this form will not send your
        information.
      </p>

      {Object.keys(errors).length > 0 && (
        <div
          className="credential-form__errors"
          role="alert"
          aria-labelledby="login-errors-title"
        >
          <h2 id="login-errors-title">Check your details</h2>
          <ul>
            {errors.email && <li>Email address: {errors.email}</li>}
            {errors.password && <li>Password: {errors.password}</li>}
          </ul>
        </div>
      )}

      <form className="credential-form" noValidate onSubmit={handleSubmit}>
        <div className="credential-form__field">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            onChange={() => clearError('email')}
            required
          />
          {errors.email && (
            <p className="credential-form__error" id="login-email-error">
              {errors.email}
            </p>
          )}
        </div>

        <div className="credential-form__field">
          <label htmlFor="login-password">Password</label>
          <div className="credential-form__password">
            <input
              id="login-password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              autoComplete="current-password"
              aria-invalid={errors.password ? 'true' : undefined}
              aria-describedby={
                errors.password ? 'login-password-error' : undefined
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
            <p className="credential-form__error" id="login-password-error">
              {errors.password}
            </p>
          )}
        </div>

        <button className="credential-form__submit" type="submit">
          Sign in
        </button>
      </form>

      {submitted && (
        <p className="account-card__result" role="status">
          Sign-in is not available yet. No account session was created.
        </p>
      )}

      <p className="account-card__return">
        <Link to="/register">Create an account</Link>
      </p>
    </AccountPageLayout>
  )
}

export default LoginPage
