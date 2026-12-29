from database import get_db

PASSWORD = "test-password-123"


def register(client, email="a@example.com"):
    return client.post("/auth/api/register", json={"name": "A", "email": email, "password": PASSWORD})


def test_password_is_hashed_and_not_returned(app, client):
    response = register(client)
    assert response.status_code == 201
    assert "password_hash" not in response.json["user"]
    with app.app_context():
        assert get_db().execute("SELECT password_hash FROM users").fetchone()[0] != PASSWORD


def test_login_logout(client):
    register(client)
    assert client.post("/auth/api/logout").status_code == 204
    assert client.get("/auth/api/me").status_code == 401
    bad = client.post("/auth/api/login", json={"email": "a@example.com", "password": "wrong-password"})
    assert bad.status_code == 401
    good = client.post("/auth/api/login", json={"email": "a@example.com", "password": PASSWORD})
    assert good.status_code == 200


def test_duplicate_email(client):
    register(client)
    assert register(client, "A@example.com").status_code == 409


def test_bookings_require_login(client):
    assert client.get("/bookings/api?email=a@example.com").status_code == 401


def test_cannot_see_or_cancel_others_booking(app):
    first, second = app.test_client(), app.test_client()
    register(first)
    register(second, "b@example.com")
    booking = first.post("/bookings/api", json={"service_id": 1, "scheduled_at": "2099-01-01T10:00:00+05:30"})
    booking_id = booking.json["booking"]["id"]
    assert second.get("/bookings/api?email=a@example.com").json["bookings"] == []
    assert second.post(f"/bookings/api/{booking_id}/cancel").status_code == 404


def test_admin_authorization_and_audit(app, client):
    assert client.get("/admin/api/bookings").status_code == 401
    register(client)
    assert client.get("/admin/api/bookings").status_code == 403
    assert app.test_cli_runner().invoke(args=["make-admin", "a@example.com"]).exit_code == 0
    booking = client.post("/bookings/api", json={"service_id": 1, "scheduled_at": "2099-01-01T10:00:00+05:30"})
    url = f"/admin/api/bookings/{booking.json['booking']['id']}/status"
    assert client.patch(url, json={"status": "completed"}).status_code == 409
    assert client.patch(url, json={"status": "confirmed"}).status_code == 200
    assert len(client.get("/admin/api/audit-events").json["events"]) == 1


def test_login_rate_limit(client):
    body = {"email": "x@example.com", "password": "wrong-password"}
    codes = [client.post("/auth/api/login", json=body).status_code for _ in range(11)]
    assert codes[-1] == 429


def test_customer_can_read_and_update_own_profile(client):
    created = register(client)
    assert created.status_code == 201
    profile = client.get("/auth/api/me")
    assert profile.status_code == 200
    assert profile.json["user"]["name"] == "A"

    updated = client.patch("/auth/api/me", json={"name": "Updated Customer"})
    assert updated.status_code == 200
    assert updated.json["user"]["name"] == "Updated Customer"
    assert updated.json["user"]["email"] == "a@example.com"


def test_profile_update_requires_authentication(client):
    assert client.patch("/auth/api/me", json={"name": "Changed"}).status_code == 401


def test_profile_update_validates_name(client):
    register(client)
    assert client.patch("/auth/api/me", json={"name": "   "}).status_code == 400
    assert client.patch("/auth/api/me", json={"name": "x" * 101}).status_code == 400
