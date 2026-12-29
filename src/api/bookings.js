import { requestJson } from './requestJson.js'

export function getCustomerBookings() {
  return requestJson('/bookings/api')
}

export function createCustomerBooking({ service_id, scheduled_at }) {
  return requestJson('/bookings/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ service_id, scheduled_at }),
  })
}

export function cancelCustomerBooking(bookingId) {
  return requestJson(`/bookings/api/${encodeURIComponent(bookingId)}/cancel`, {
    method: 'POST',
  })
}
