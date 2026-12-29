import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AccountPageLayout from '../components/AccountPageLayout.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import { validateCredentials } from '../forms/validateCredentials.js'
import '../styles/credential-form.css'

function LoginPage() {
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const nextErrors = validateCredentials(form)
    setErrors(nextErrors)
    setServerError('')
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      await signIn({
        email: form.elements.email.value.trim(),
        password: form.elements.password.value,
      })
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (error) {
      setServerError(error.message || 'Unable to sign in. Please try again.')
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
    <AccountPageLayout eyebrow="Your HomeEase account" title="Sign in" introduction="Sign in to continue to HomeEase.">
      {serverError && <p className="credential-form__errors" role="alert">{serverError}</p>}
      {Object.keys(errors).length > 0 && (
        <div className="credential-form__errors" role="alert" aria-labelledby="login-errors-title">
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
          <input id="login-email" name="email" type="email" autoComplete="username" required
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            onChange={() => clearError('email')} />
          {errors.email && <p className="credential-form__error" id="login-email-error">{errors.email}</p>}
        </div>
        <div className="credential-form__field">
          <label htmlFor="login-password">Password</label>
          <div className="credential-form__password">
            <input id="login-password" name="password" type={passwordVisible ? 'text' : 'password'}
              autoComplete="current-password" required
              aria-invalid={errors.password ? 'true' : undefined}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              onChange={() => clearError('password')} />
            <button className="credential-form__visibility" type="button"
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              onClick={() => setPasswordVisible((visible) => !visible)}>
              {passwordVisible ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <p className="credential-form__error" id="login-password-error">{errors.password}</p>}
        </div>
        <button className="credential-form__submit" type="submit" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="account-card__return"><Link to="/register">Create an account</Link></p>
    </AccountPageLayout>
  )
}

export default LoginPage
