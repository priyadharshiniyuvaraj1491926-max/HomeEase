def test_registration_rejects_non_object_payload(client):
    response = client.post("/auth/api/register", json=["not", "an", "object"])
    assert response.status_code == 400


def test_registration_rejects_invalid_email(client):
    response = client.post("/auth/api/register", json={"name": "Test User", "email": "invalid", "password": "valid-pass-123"})
    assert response.status_code == 400


def test_registration_rejects_short_password(client):
    response = client.post("/auth/api/register", json={"name": "Test User", "email": "short@example.com", "password": "short"})
    assert response.status_code == 400


def test_registration_normalizes_email_case(client):
    response = client.post("/auth/api/register", json={"name": "Test User", "email": "Case@Example.com", "password": "valid-pass-123"})
    assert response.status_code == 201
    assert response.get_json()["user"]["email"] == "case@example.com"
