export function validateCredentials(form) {
  const email = form.elements.namedItem('email')
  const password = form.elements.namedItem('password')
  const errors = {}

  if (!email || email.validity.valueMissing) {
    errors.email = 'Enter your email address.'
  } else if (email.validity.typeMismatch) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password || password.validity.valueMissing) {
    errors.password = 'Enter a password.'
  }

  return errors
}
