def test_catalogue_page_loads(client):
    response = client.get("/services/")
    assert response.status_code == 200
    assert b"Find the right service" in response.data

def test_categories_api_returns_database_categories(client):
    response = client.get("/services/api/categories")
    assert response.status_code == 200
    assert response.json["categories"][0]["slug"] == "cleaning"

def test_services_api_returns_database_services(client):
    response = client.get("/services/api")
    assert response.status_code == 200
    assert response.json["count"] == 1
    assert response.json["services"][0]["slug"] == "home-cleaning"

def test_search_filters_services(client):
    response = client.get("/services/api?q=cleaning")
    assert response.status_code == 200
    assert response.json["count"] == 1

def test_category_filter_uses_category_slug(client):
    response = client.get("/services/api?category=cleaning")
    assert response.json["count"] == 1
    assert client.get("/services/api?category=unknown").json["count"] == 0

def test_price_filter(client):
    assert client.get("/services/api?min_price=800").json["count"] == 0
    assert client.get("/services/api?max_price=800").json["count"] == 1

def test_invalid_price_filter_returns_400(client):
    response = client.get("/services/api?min_price=-5")
    assert response.status_code == 400

def test_invalid_price_range_returns_400(client):
    response = client.get("/services/api?min_price=900&max_price=100")
    assert response.status_code == 400

def test_service_detail_page(client):
    response = client.get("/services/home-cleaning")
    assert response.status_code == 200
    assert b"Home cleaning" in response.data

def test_missing_service_returns_404(client):
    response = client.get("/services/not-a-real-service")
    assert response.status_code == 404

def test_sort_options(client):
    for sort in ("name", "price_low", "price_high", "duration"):
        assert client.get(f"/services/api?sort={sort}").status_code == 200

def test_get_active_service_by_id_returns_service(client):
    from services import repository

    with client.application.app_context():
        service = repository.get_active_service_by_id(1)

    assert service is not None
    assert service["id"] == 1
    assert service["slug"] == "home-cleaning"


def test_get_active_service_by_id_returns_none_for_missing_service(client):
    from services import repository

    with client.application.app_context():
        service = repository.get_active_service_by_id(9999)

    assert service is None
