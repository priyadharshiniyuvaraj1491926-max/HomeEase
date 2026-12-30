from urllib.parse import urlencode


def test_catalogue_search_returns_matching_service(client):
    response = client.get("/services/api?q=cleaning")
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["count"] == 1
    assert payload["services"][0]["slug"] == "home-cleaning"


def test_catalogue_category_filter_returns_matching_services(client):
    response = client.get("/services/api?category=cleaning")
    assert response.status_code == 200
    assert all(item["category_slug"] == "cleaning" for item in response.get_json()["services"])


def test_catalogue_rejects_negative_minimum_price(client):
    response = client.get("/services/api?min_price=-1")
    assert response.status_code == 400
    assert "non-negative" in response.get_json()["error"]


def test_catalogue_rejects_minimum_above_maximum(client):
    response = client.get("/services/api?" + urlencode({"min_price": 900, "max_price": 500}))
    assert response.status_code == 400
    assert "greater than maximum" in response.get_json()["error"]


def test_catalogue_accepts_supported_sort_options(client):
    for sort in ("name", "price_low", "price_high", "duration"):
        response = client.get(f"/services/api?sort={sort}")
        assert response.status_code == 200
        assert isinstance(response.get_json()["services"], list)
