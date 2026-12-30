def test_inactive_service_is_not_returned_by_public_catalogue(client, app):
    with app.app_context():
        from database import get_db
        get_db().execute("UPDATE services SET is_active = 0 WHERE id = 1")
        get_db().commit()
    response = client.get("/services/api")
    assert response.status_code == 200
    assert response.get_json()["services"] == []


def test_inactive_category_is_not_returned_by_categories_api(client, app):
    with app.app_context():
        from database import get_db
        get_db().execute("UPDATE service_categories SET is_active = 0 WHERE slug = 'cleaning'")
        get_db().commit()
    response = client.get("/services/api/categories")
    assert response.status_code == 200
    assert response.get_json()["categories"] == []
