def _register(client, email):
    return client.post("/auth/api/register", json={"name": "Customer", "email": email, "password": "strong-pass-123"})


def test_customer_cannot_see_another_customers_bookings(app, client):
    _register(client, "first@example.com")
    created = client.post("/bookings/api", json={"service_id": 1, "scheduled_at": "2035-01-01T10:00:00+00:00"})
    assert created.status_code == 201

    other_customer = app.test_client()
    _register(other_customer, "second@example.com")
    response = other_customer.get("/bookings/api")
    assert response.status_code == 200
    assert response.get_json()["bookings"] == []
