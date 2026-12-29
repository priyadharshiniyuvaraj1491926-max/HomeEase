import { requestJson } from './requestJson.js'

function post(path, body) {
  return requestJson(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function registerAccount({ name, email, password }) {
  return post('/auth/api/register', { name, email, password })
}

export function loginAccount({ email, password }) {
  return post('/auth/api/login', { email, password })
}

export function getCurrentUser() {
  return requestJson('/auth/api/me')
}

export function updateCurrentUser({ name }) {
  return requestJson('/auth/api/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
}

export function logoutAccount() {
  return post('/auth/api/logout', {})
}
