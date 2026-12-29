import { requestJson } from './requestJson.js'

export function getCustomerBookings() {
  return requestJson('/bookings/api')
}

export function cancelCustomerBooking(bookingId) {
  return requestJson(`/bookings/api/${encodeURIComponent(bookingId)}/cancel`, {
    method: 'POST',
  })
}
