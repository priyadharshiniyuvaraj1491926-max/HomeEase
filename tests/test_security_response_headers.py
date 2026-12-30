def test_health_response_includes_security_headers(client):
    response = client.get("/health")
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["Referrer-Policy"] == "same-origin"


def test_authenticated_route_responses_are_not_cached(client):
    response = client.get("/bookings/api")
    assert response.headers["Cache-Control"] == "no-store"
