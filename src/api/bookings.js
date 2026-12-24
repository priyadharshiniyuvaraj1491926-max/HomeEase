import { requestJson } from './requestJson.js'

export function getCustomerBookings(email) {
  const normalizedEmail = String(email ?? '').trim().toLowerCase()

  if (!normalizedEmail) {
    throw new TypeError('A customer email address is required.')
  }

  return requestJson(
    `/bookings/api?email=${encodeURIComponent(normalizedEmail)}`,
  )
}
