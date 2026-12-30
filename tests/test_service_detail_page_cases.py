def test_service_detail_page_renders_active_service(client):
    response = client.get("/services/home-cleaning")
    assert response.status_code == 200
    assert b"Home cleaning" in response.data


def test_service_detail_page_returns_not_found_for_unknown_slug(client):
    response = client.get("/services/not-a-real-service")
    assert response.status_code == 404
