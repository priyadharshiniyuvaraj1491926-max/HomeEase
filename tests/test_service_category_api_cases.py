def test_categories_endpoint_returns_category_list(client):
    response = client.get("/services/api/categories")
    assert response.status_code == 200
    payload = response.get_json()
    assert isinstance(payload["categories"], list)
    assert payload["categories"][0]["slug"] == "cleaning"
    assert payload["categories"][0]["service_count"] == 1


def test_categories_endpoint_uses_json_content_type(client):
    response = client.get("/services/api/categories")
    assert response.mimetype == "application/json"
