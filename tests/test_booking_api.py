import pytest


@pytest.fixture(autouse=True)
def signed_in(client):
    client.post("/auth/api/register", json={
        "name": "Test Customer",
        "email": "test@example.com",
        "password": "test-password-123",
    })


def test_create_booking_api(client):
    response = client.post("/bookings/api", json={
        "service_id": 1,
        "customer_name": "Test Customer",
        "customer_email": "test@example.com",
        "scheduled_at": "2099-01-10T10:00:00+05:30",
    })

    assert response.status_code == 201
    assert response.json["booking"]["status"] == "pending"


def test_create_booking_uses_signed_in_name(client):
    response = client.post("/bookings/api", json={
        "service_id": 1,
        "customer_email": "test@example.com",
        "scheduled_at": "2099-01-10T10:00:00+05:30",
    })

    assert response.status_code == 201
    assert response.json["booking"]["customer_name"] == "Test Customer"


def test_get_customer_booking_history(client):
    client.post("/bookings/api", json={
        "service_id": 1,
        "customer_name": "Test Customer",
        "customer_email": "test@example.com",
        "scheduled_at": "2099-01-10T10:00:00+05:30",
    })

    response = client.get(
        "/bookings/api?email=test@example.com"
    )

    assert response.status_code == 200
    assert len(response.json["bookings"]) == 1


def test_cancel_booking_api(client):
    create_response = client.post("/bookings/api", json={
        "service_id": 1,
        "customer_name": "Test Customer",
        "customer_email": "test@example.com",
        "scheduled_at": "2099-01-10T10:00:00+05:30",
    })

    booking_id = create_response.json["booking"]["id"]

    response = client.post(
        f"/bookings/api/{booking_id}/cancel"
    )

    assert response.status_code == 200