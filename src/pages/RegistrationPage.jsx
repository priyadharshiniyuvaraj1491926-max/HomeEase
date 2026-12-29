import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AccountPageLayout from '../components/AccountPageLayout.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { validateCredentials } from '../forms/validateCredentials.js'
import '../styles/credential-form.css'

function RegistrationPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const nextErrors = validateCredentials(form)
    if (!form.elements.name.value.trim()) nextErrors.name = 'Enter your name.'
    if (form.elements.password.value.length < 8) nextErrors.password = 'Password must be at least 8 characters.'
    setErrors(nextErrors)
    setServerError('')
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      await signUp({
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to create your account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setServerError('')
  }

  return (
    <AccountPageLayout eyebrow="Your HomeEase account" title="Create an account" introduction="Use your name, email address and a password to get started.">
      {serverError && <p className="credential-form__errors" role="alert">{serverError}</p>}
      {Object.keys(errors).length > 0 && (
        <div className="credential-form__errors" role="alert" aria-labelledby="registration-errors-title">
          <h2 id="registration-errors-title">Check your details</h2>
          <ul>
            {errors.name && <li>Name: {errors.name}</li>}
            {errors.email && <li>Email address: {errors.email}</li>}
            {errors.password && <li>Password: {errors.password}</li>}
          </ul>
        </div>
      )}
      <form className="credential-form" noValidate onSubmit={handleSubmit}>
        <div className="credential-form__field">
          <label htmlFor="registration-name">Full name</label>
          <input id="registration-name" name="name" type="text" autoComplete="name" required
            aria-invalid={errors.name ? 'true' : undefined} onChange={() => clearError('name')} />
          {errors.name && <p className="credential-form__error">{errors.name}</p>}
        </div>
        <div className="credential-form__field">
          <label htmlFor="registration-email">Email address</label>
          <input id="registration-email" name="email" type="email" autoComplete="email" required
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'registration-email-error' : undefined}
            onChange={() => clearError('email')} />
          {errors.email && <p className="credential-form__error" id="registration-email-error">{errors.email}</p>}
        </div>
        <div className="credential-form__field">
          <label htmlFor="registration-password">Password</label>
          <div className="credential-form__password">
            <input id="registration-password" name="password" type={passwordVisible ? 'text' : 'password'}
              autoComplete="new-password" required minLength={8}
              aria-invalid={errors.password ? 'true' : undefined}
              aria-describedby={errors.password ? 'registration-password-error' : undefined}
              onChange={() => clearError('password')} />
            <button className="credential-form__visibility" type="button"
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              onClick={() => setPasswordVisible((visible) => !visible)}>
              {passwordVisible ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <p className="credential-form__error" id="registration-password-error">{errors.password}</p>}
        </div>
        <button className="credential-form__submit" type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="account-card__return"><Link to="/login">Already have an account? Sign in</Link></p>
    </AccountPageLayout>
  )
}

export default RegistrationPage
