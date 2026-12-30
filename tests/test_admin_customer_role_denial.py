def test_authenticated_customer_is_forbidden_from_admin_api(client):
    registered = client.post("/auth/api/register", json={"name": "Regular Customer", "email": "regular@example.com", "password": "strong-pass-123"})
    assert registered.status_code == 201
    response = client.get("/admin/api/providers")
    assert response.status_code == 403
    assert response.get_json()["error"] == "Administrator access required."
