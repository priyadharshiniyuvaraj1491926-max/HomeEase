def _register(client):
    return client.post("/auth/api/register", json={"name": "Customer", "email": "profile@example.com", "password": "strong-pass-123"})


def test_profile_update_rejects_empty_name(client):
    _register(client)
    response = client.patch("/auth/api/me", json={"name": "   "})
    assert response.status_code == 400


def test_profile_update_rejects_non_string_name(client):
    _register(client)
    response = client.patch("/auth/api/me", json={"name": 123})
    assert response.status_code == 400


def test_profile_update_accepts_trimmed_name(client):
    _register(client)
    response = client.patch("/auth/api/me", json={"name": "  Updated Customer  "})
    assert response.status_code == 200
    assert response.get_json()["user"]["name"] == "Updated Customer"
