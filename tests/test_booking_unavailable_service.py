def test_booking_rejects_unknown_service_id(client):
    client.post("/auth/api/register", json={"name": "Customer", "email": "service-check@example.com", "password": "strong-pass-123"})
    response = client.post("/bookings/api", json={"service_id": 99999, "scheduled_at": "2035-01-01T10:00:00+00:00"})
    assert response.status_code == 400
    assert response.get_json()["error"] == "Selected service is unavailable."


def test_booking_rejects_inactive_service(client, app):
    client.post("/auth/api/register", json={"name": "Customer", "email": "inactive-service@example.com", "password": "strong-pass-123"})
    with app.app_context():
        from database import get_db
        get_db().execute("UPDATE services SET is_active = 0 WHERE id = 1")
        get_db().commit()
    response = client.post("/bookings/api", json={"service_id": 1, "scheduled_at": "2035-01-01T10:00:00+00:00"})
    assert response.status_code == 400
