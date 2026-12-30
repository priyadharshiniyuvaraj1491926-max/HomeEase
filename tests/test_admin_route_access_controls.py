import pytest


@pytest.mark.parametrize("path", ["/admin/api/bookings", "/admin/api/providers", "/admin/api/categories", "/admin/api/services", "/admin/api/audit-events"])
def test_admin_api_requires_authenticated_admin(client, path):
    response = client.get(path)
    assert response.status_code == 401
