def test_current_user_endpoint_returns_signed_in_customer(client):
    registered = client.post("/auth/api/register", json={"name": "Session User", "email": "session@example.com", "password": "strong-pass-123"})
    assert registered.status_code == 201
    response = client.get("/auth/api/me")
    assert response.status_code == 200
    assert response.get_json()["user"]["email"] == "session@example.com"


def test_logout_invalidates_customer_session(client):
    client.post("/auth/api/register", json={"name": "Session User", "email": "logout@example.com", "password": "strong-pass-123"})
    logout = client.post("/auth/api/logout")
    assert logout.status_code == 204
    current = client.get("/auth/api/me")
    assert current.status_code == 401
