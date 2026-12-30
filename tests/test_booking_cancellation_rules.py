def test_customer_can_cancel_own_pending_booking(client):
    registered = client.post("/auth/api/register", json={"name": "Customer", "email": "cancel@example.com", "password": "strong-pass-123"})
    assert registered.status_code == 201
    created = client.post("/bookings/api", json={"service_id": 1, "scheduled_at": "2035-01-01T10:00:00+00:00"})
    assert created.status_code == 201
    booking_id = created.get_json()["booking"]["id"]

    cancelled = client.post(f"/bookings/api/{booking_id}/cancel")
    assert cancelled.status_code == 200
    history = client.get("/bookings/api").get_json()["bookings"]
    assert history[0]["status"] == "cancelled"


def test_customer_cannot_cancel_unknown_booking(client):
    client.post("/auth/api/register", json={"name": "Customer", "email": "unknown-cancel@example.com", "password": "strong-pass-123"})
    response = client.post("/bookings/api/99999/cancel")
    assert response.status_code == 404
