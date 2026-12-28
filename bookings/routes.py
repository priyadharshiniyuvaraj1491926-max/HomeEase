from flask import Blueprint, g, jsonify, request

from auth.security import login_required

from bookings import repository
from bookings.validation import validate_booking_request
from services.repository import get_active_service_by_id

bookings_bp = Blueprint("bookings", __name__)


@bookings_bp.post("/api")
@login_required
def create_booking():
    payload = request.get_json(silent=True)

    try:
        data = validate_booking_request(
            payload,
            service_lookup=get_active_service_by_id,
        )

        booking = repository.create_booking(
            data["service_id"],
            g.user["name"],
            g.user["email"],
            data["scheduled_at"].isoformat(),
            g.user["id"],
        )

        return jsonify(
            message="Booking created successfully.",
            booking=dict(booking),
        ), 201

    except ValueError as error:
        return jsonify(error=str(error)), 400


@bookings_bp.get("/api")
@login_required
def customer_bookings():
    bookings = repository.list_customer_bookings(g.user["id"])

    return jsonify(bookings=[dict(booking) for booking in bookings])


@bookings_bp.post("/api/<int:booking_id>/cancel")
@login_required
def cancel_booking(booking_id):
    booking = repository.get_booking_by_id(booking_id)
    if not booking or booking["user_id"] != g.user["id"]:
        return jsonify(error="Booking not found."), 404

    if not repository.cancel_booking(booking_id):
        return jsonify(error="This booking cannot be cancelled."), 409

    return jsonify(message="Booking cancelled successfully.")


@bookings_bp.get("/api/<int:booking_id>")
@login_required
def booking_details(booking_id):
    booking = repository.get_booking_by_id(booking_id)
    if not booking or booking["user_id"] != g.user["id"]:
        return jsonify(error="Booking not found."), 404
    return jsonify(booking=dict(booking))
