from database import get_db

def list_categories():
    return get_db().execute(
        """SELECT c.id, c.name, c.slug, c.description,
                  COUNT(s.id) AS service_count
           FROM service_categories c
           LEFT JOIN services s
             ON s.category_id = c.id AND s.is_active = 1
           WHERE c.is_active = 1
           GROUP BY c.id
           ORDER BY c.name COLLATE NOCASE"""
    ).fetchall()

def list_services(search="", category="", sort="name", minimum=None, maximum=None):
    order_by = {
        "name": "s.name COLLATE NOCASE ASC",
        "price_low": "s.price ASC, s.name COLLATE NOCASE ASC",
        "price_high": "s.price DESC, s.name COLLATE NOCASE ASC",
        "duration": "s.duration_minutes ASC, s.name COLLATE NOCASE ASC",
    }.get(sort, "s.name COLLATE NOCASE ASC")

    sql = """SELECT s.id, s.name, s.slug, s.short_description,
                    s.price, s.duration_minutes, s.image_url,
                    c.name AS category_name, c.slug AS category_slug
             FROM services s
             JOIN service_categories c ON c.id = s.category_id
             WHERE s.is_active = 1 AND c.is_active = 1"""
    params = []

    if search:
        sql += " AND (s.name LIKE ? OR s.short_description LIKE ? OR s.description LIKE ?)"
        pattern = f"%{search}%"
        params.extend([pattern, pattern, pattern])
    if category:
        sql += " AND c.slug = ?"
        params.append(category)
    if minimum is not None:
        sql += " AND s.price >= ?"
        params.append(minimum)
    if maximum is not None:
        sql += " AND s.price <= ?"
        params.append(maximum)

    sql += f" ORDER BY {order_by}"
    return get_db().execute(sql, params).fetchall()

def get_service_by_slug(slug):
    return get_db().execute(
        """SELECT s.id, s.name, s.slug, s.short_description, s.description,
                  s.price, s.duration_minutes, s.image_url,
                  c.name AS category_name, c.slug AS category_slug
           FROM services s
           JOIN service_categories c ON c.id = s.category_id
           WHERE s.slug = ? AND s.is_active = 1 AND c.is_active = 1""",
        (slug,),
    ).fetchone()
def get_active_service_by_id(service_id):
    return get_db().execute(
        """SELECT s.id, s.name, s.slug, s.price, s.duration_minutes,
                  c.name AS category_name, c.slug AS category_slug
           FROM services s
           JOIN service_categories c ON c.id = s.category_id
           WHERE s.id = ?
             AND s.is_active = 1
             AND c.is_active = 1""",
        (service_id,),
    ).fetchone()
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
