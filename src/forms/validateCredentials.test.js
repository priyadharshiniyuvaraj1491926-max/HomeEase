import { describe, expect, it } from 'vitest'
import { validateCredentials } from './validateCredentials.js'

function createCredentialsForm({ email = '', password = '' } = {}) {
  const form = document.createElement('form')
  const emailInput = document.createElement('input')
  emailInput.name = 'email'
  emailInput.type = 'email'
  emailInput.required = true
  emailInput.value = email

  const passwordInput = document.createElement('input')
  passwordInput.name = 'password'
  passwordInput.type = 'password'
  passwordInput.required = true
  passwordInput.value = password

  form.append(emailInput, passwordInput)
  return form
}

describe('validateCredentials', () => {
  it('requires both an email address and a password', () => {
    expect(validateCredentials(createCredentialsForm())).toEqual({
      email: 'Enter your email address.',
      password: 'Enter a password.',
    })
  })

  it('rejects a malformed email address', () => {
    expect(
      validateCredentials(
        createCredentialsForm({ email: 'not-an-email', password: 'secret' }),
      ),
    ).toEqual({ email: 'Enter a valid email address.' })
  })

  it('accepts a valid email address and a non-empty password', () => {
    expect(
      validateCredentials(
        createCredentialsForm({
          email: 'customer@example.com',
          password: 'a-password',
        }),
      ),
    ).toEqual({})
  })
})
