from flask import Blueprint, jsonify, request

from bookings import repository
from bookings.validation import validate_booking_request
from services.repository import get_active_service_by_id

bookings_bp = Blueprint("bookings", __name__)


@bookings_bp.post("/api")
def create_booking():
    payload = request.get_json(silent=True)

    try:
        data = validate_booking_request(
            payload,
            service_lookup=get_active_service_by_id,
        )

        if not isinstance(payload.get("customer_name"), str) or not payload["customer_name"].strip():
            return jsonify(error="Customer name is required."), 400

        if not isinstance(payload.get("customer_email"), str) or "@" not in payload["customer_email"]:
            return jsonify(error="A valid customer email is required."), 400

        booking = repository.create_booking(
            data["service_id"],
            payload["customer_name"].strip(),
            payload["customer_email"].strip().lower(),
            data["scheduled_at"].isoformat(),
        )

        return jsonify(
            message="Booking created successfully.",
            booking=dict(booking),
        ), 201

    except ValueError as error:
        return jsonify(error=str(error)), 400


@bookings_bp.get("/api")
def customer_bookings():
    email = request.args.get("email", "").strip().lower()

    if not email or "@" not in email:
        return jsonify(error="A valid customer email is required."), 400

    bookings = repository.list_customer_bookings(email)

    return jsonify(bookings=[dict(booking) for booking in bookings])


@bookings_bp.post("/api/<int:booking_id>/cancel")
def cancel_booking(booking_id):
    if not repository.get_booking_by_id(booking_id):
        return jsonify(error="Booking not found."), 404

    if not repository.cancel_booking(booking_id):
        return jsonify(error="This booking cannot be cancelled."), 409

    return jsonify(message="Booking cancelled successfully.")