import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/registration.css'

function RegistrationPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget
    const email = form.elements.namedItem('email')
    const password = form.elements.namedItem('password')
    const nextErrors = {}

    if (email.validity.valueMissing) {
      nextErrors.email = 'Enter your email address.'
    } else if (email.validity.typeMismatch) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (password.validity.valueMissing) {
      nextErrors.password = 'Enter a password.'
    }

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
    <main className="registration-page">
      <header className="registration-page__header">
        <Link className="registration-page__brand" to="/">
          <img src="/homeease-mark.svg" alt="" />
          <span>HomeEase</span>
        </Link>
      </header>

      <section
        className="registration-card"
        aria-labelledby="registration-title"
      >
        <p className="registration-card__eyebrow">Your HomeEase account</p>
        <h1 id="registration-title">Create an account</h1>
        <p className="registration-card__intro">
          Use your email address and a password to get started.
        </p>
        <p className="registration-card__notice">
          Account creation is not connected yet. Submitting this form will not
          send your information.
        </p>

        {Object.keys(errors).length > 0 && (
          <div
            className="registration-form__errors"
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

        <form
          className="registration-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <div className="registration-form__field">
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
              <p className="registration-form__error" id="registration-email-error">
                {errors.email}
              </p>
            )}
          </div>

          <div className="registration-form__field">
            <label htmlFor="registration-password">Password</label>
            <div className="registration-form__password">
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
                className="registration-form__visibility"
                type="button"
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                onClick={() => setPasswordVisible((visible) => !visible)}
              >
                {passwordVisible ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && (
              <p
                className="registration-form__error"
                id="registration-password-error"
              >
                {errors.password}
              </p>
            )}
          </div>

          <button className="registration-form__submit" type="submit">
            Create account
          </button>
        </form>

        {submitted && (
          <p className="registration-card__result" role="status">
            Registration is not available yet. No account was created.
          </p>
        )}

        <p className="registration-card__return">
          <Link to="/">Return to HomeEase</Link>
        </p>
      </section>
    </main>
  )
}

export default RegistrationPage
