import pytest
from app import create_app
from database import get_db

@pytest.fixture()
def app(tmp_path):
    app = create_app({
        "TESTING": True,
        "DATABASE": str(tmp_path / "test.sqlite3"),
        "SECRET_KEY": "test",
    })
    with app.app_context():
        db = get_db()
        db.execute("INSERT INTO service_categories (name, slug) VALUES (?, ?)", ("Cleaning", "cleaning"))
        category_id = db.execute("SELECT id FROM service_categories WHERE slug='cleaning'").fetchone()["id"]
        db.execute(
            """INSERT INTO services
               (category_id, name, slug, short_description, description, price, duration_minutes)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (category_id, "Home cleaning", "home-cleaning", "General home cleaning",
             "A detailed home cleaning service.", 799, 90),
        )
        db.commit()
    yield app

@pytest.fixture()
def client(app):
    return app.test_client()
