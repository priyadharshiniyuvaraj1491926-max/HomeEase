def _signed_in_client(client):
    client.post("/auth/api/register", json={"name": "Booking User", "email": "payload@example.com", "password": "strong-pass-123"})


def test_booking_rejects_missing_json_payload(client):
    _signed_in_client(client)
    response = client.post("/bookings/api", data="not-json", content_type="text/plain")
    assert response.status_code == 400


def test_booking_rejects_missing_schedule(client):
    _signed_in_client(client)
    response = client.post("/bookings/api", json={"service_id": 1})
    assert response.status_code == 400
    assert "date and time" in response.get_json()["error"]


def test_booking_rejects_non_numeric_service_id(client):
    _signed_in_client(client)
    response = client.post("/bookings/api", json={"service_id": "not-a-number", "scheduled_at": "2035-01-01T10:00:00+00:00"})
    assert response.status_code == 400
    assert "integer" in response.get_json()["error"]
