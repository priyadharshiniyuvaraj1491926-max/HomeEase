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


def test_provider_management(app, client):
    make_admin(app, client)
    created = client.post("/admin/api/providers", json={"name": "P", "service_id": 1})
    url = f"/admin/api/providers/{created.json['id']}"
    assert client.get(url).status_code == 200
    assert client.patch(url, json={"name": " "}).status_code == 400
    assert client.patch(url, json={"name": "New"}).json["name"] == "New"
    assert client.post(url + "/deactivate").json["is_active"] == 0
    assert client.post(url + "/activate").json["is_active"] == 1


def test_category_management(app, client):
    make_admin(app, client)
    body = {"name": "Plumbing", "slug": "plumbing"}
    created = client.post("/admin/api/categories", json=body)
    assert created.status_code == 201
    assert client.post("/admin/api/categories", json=body).status_code == 409
    assert client.post("/admin/api/categories", json={"name": "X", "slug": "Bad Slug"}).status_code == 400
    url = f"/admin/api/categories/{created.json['id']}"
    assert client.patch(url, json={"name": "Cleaning"}).status_code == 409
    assert client.post(url + "/deactivate").json["is_active"] == 0
    assert client.post(url + "/activate").json["is_active"] == 1


def test_service_management(app, client):
    make_admin(app, client)
    body = {"name": "Deep clean", "slug": "deep-clean", "price": 999, "category_id": 1}
    created = client.post("/admin/api/services", json=body)
    assert created.status_code == 201
    assert client.post("/admin/api/services", json=body).status_code == 409
    url = f"/admin/api/services/{created.json['id']}"
    assert client.patch(url, json={"price": -1}).status_code == 400
    assert client.patch(url, json={"price": 500}).json["price"] == 500
    assert client.post(url + "/deactivate").json["is_active"] == 0
    assert client.post(url + "/activate").json["is_active"] == 1


def test_customer_cannot_manage_catalogue(client):
    register(client, "a@example.com")
    assert client.post("/admin/api/services", json={}).status_code == 403
    assert client.post("/admin/api/categories", json={}).status_code == 403
    assert client.post("/admin/api/providers/1/deactivate").status_code == 403


def test_admin_booking_filter_and_pagination(app, client):
    make_admin(app, client)
    client.post("/bookings/api", json=BOOKING)
    client.post("/bookings/api", json=BOOKING)
    assert len(client.get("/admin/api/bookings?limit=1").json["bookings"]) == 1
    assert client.get("/admin/api/bookings?status=completed").json["bookings"] == []
    assert len(client.get("/admin/api/bookings?status=pending").json["bookings"]) == 2
