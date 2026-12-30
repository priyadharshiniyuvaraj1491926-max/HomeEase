def test_booking_list_requires_authentication(client):
    response = client.get("/bookings/api")
    assert response.status_code == 401


def test_booking_create_requires_authentication(client):
    response = client.post("/bookings/api", json={"service_id": 1, "scheduled_at": "2035-01-01T10:00:00+00:00"})
    assert response.status_code == 401


def test_booking_details_require_authentication(client):
    response = client.get("/bookings/api/1")
    assert response.status_code == 401
