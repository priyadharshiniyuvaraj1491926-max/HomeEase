def test_registration_rejects_duplicate_email_case_insensitively(client):
    first = client.post("/auth/api/register", json={"name": "First", "email": "duplicate@example.com", "password": "strong-pass-123"})
    assert first.status_code == 201
    client.post("/auth/api/logout")
    second = client.post("/auth/api/register", json={"name": "Second", "email": "DUPLICATE@example.com", "password": "strong-pass-456"})
    assert second.status_code == 409
