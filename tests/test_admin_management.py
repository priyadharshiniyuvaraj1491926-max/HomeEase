BOOKING = {"service_id": 1, "scheduled_at": "2099-01-01T10:00:00+05:30"}


def register(client, email):
    client.post("/auth/api/register", json={"name": "U", "email": email, "password": "test-password-123"})


def make_admin(app, client):
    register(client, "admin@example.com")
    app.test_cli_runner().invoke(args=["make-admin", "admin@example.com"])


def test_owner_can_view_booking(client):
    register(client, "a@example.com")
    booking_id = client.post("/bookings/api", json=BOOKING).json["booking"]["id"]
    assert client.get(f"/bookings/api/{booking_id}").status_code == 200


def test_other_user_cannot_view_booking(app):
    first, second = app.test_client(), app.test_client()
    register(first, "a@example.com")
    register(second, "b@example.com")
    booking_id = first.post("/bookings/api", json=BOOKING).json["booking"]["id"]
    assert second.get(f"/bookings/api/{booking_id}").status_code == 404
