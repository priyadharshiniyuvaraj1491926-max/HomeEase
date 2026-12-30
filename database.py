import sqlite3
from pathlib import Path
from flask import current_app, g

SCHEMA = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS service_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    short_description TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    price REAL NOT NULL CHECK (price >= 0),
    duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
    image_url TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES service_categories(id)
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    session_version INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    service_id INTEGER NOT NULL REFERENCES services(id),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS audit_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_id INTEGER NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    target_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    scheduled_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending', 'confirmed', 'in_progress',
            'completed', 'cancelled'
        )),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id)
);

CREATE INDEX IF NOT EXISTS idx_services_category_active
ON services(category_id, is_active);

CREATE INDEX IF NOT EXISTS idx_services_name
ON services(name COLLATE NOCASE);

CREATE INDEX IF NOT EXISTS idx_bookings_service
ON bookings(service_id);

CREATE INDEX IF NOT EXISTS idx_bookings_status
ON bookings(status);
"""

# Indicative demo catalogue prices in INR. Administrators can change these later.
DEFAULT_CATALOGUE = (
    ("Cleaning", "cleaning", "Home cleaning and deep-cleaning services.", (
        ("Basic Home Cleaning", "basic-home-cleaning", "Routine cleaning for everyday living spaces.", 799, 120),
        ("Deep Home Cleaning", "deep-home-cleaning", "Detailed cleaning for rooms, floors, and common areas.", 1499, 240),
    )),
    ("Plumbing", "plumbing", "Repairs for taps, pipes, and household plumbing.", (
        ("Tap Repair", "tap-repair", "Inspection and repair of a leaking or faulty tap.", 299, 60),
        ("Pipe Leakage Repair", "pipe-leakage-repair", "Find and repair a common household pipe leak.", 499, 60),
    )),
    ("Electrical", "electrical", "Common electrical installation and repair work.", (
        ("Fan Installation", "fan-installation", "Installation of one ceiling fan at an existing point.", 399, 60),
        ("Switch Repair", "switch-repair", "Repair or replacement of a faulty switch.", 199, 30),
    )),
    ("Painting", "painting", "Painting and touch-up services for your home.", (
        ("Single Room Painting", "single-room-painting", "Painting service for one standard room.", 2999, 480),
    )),
    ("Appliance Repair", "appliance-repair", "Maintenance and repair for household appliances.", (
        ("AC Service", "ac-service", "Basic air-conditioner inspection and servicing.", 799, 60),
        ("Washing Machine Repair", "washing-machine-repair", "Inspection and common washing-machine repairs.", 599, 60),
    )),
    ("Pest Control", "pest-control", "General pest inspection and treatment.", (
        ("General Pest Control", "general-pest-control", "General pest-control treatment for a home.", 999, 120),
    )),
    ("Gardening", "gardening", "Garden and outdoor-space maintenance.", (
        ("Garden Maintenance", "garden-maintenance", "Basic trimming, cleaning, and garden upkeep.", 499, 60),
    )),
    ("Carpentry", "carpentry", "Furniture and basic household woodwork repairs.", (
        ("Furniture Repair", "furniture-repair", "Basic repair for common household furniture issues.", 499, 60),
    )),
)


def seed_default_catalogue(db):
    """Insert the starter catalogue once without overwriting admin changes."""
    for category_name, category_slug, description, services in DEFAULT_CATALOGUE:
        db.execute(
            """INSERT OR IGNORE INTO service_categories (name, slug, description)
               VALUES (?, ?, ?)""",
            (category_name, category_slug, description),
        )
        category = db.execute(
            "SELECT id FROM service_categories WHERE slug = ?",
            (category_slug,),
        ).fetchone()
        for name, slug, short_description, price, duration in services:
            db.execute(
                """INSERT OR IGNORE INTO services
                   (category_id, name, slug, short_description, description, price, duration_minutes)
                   VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (
                    category["id"], name, slug, short_description,
                    short_description, price, duration,
                ),
            )
    db.commit()


def get_db():
    if "db" not in g:
        db_path = Path(current_app.config["DATABASE"])
        db_path.parent.mkdir(parents=True, exist_ok=True)
        g.db = sqlite3.connect(db_path)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


def init_db():
    db = get_db()
    db.executescript(SCHEMA)
    columns = {row["name"] for row in db.execute("PRAGMA table_info(bookings)")}
    if "user_id" not in columns:
        db.execute("ALTER TABLE bookings ADD COLUMN user_id INTEGER REFERENCES users(id)")
    if not current_app.config.get("TESTING"):
        seed_default_catalogue(db)
    db.commit()


def init_app(app):
    with app.app_context():
        init_db()


def close_db(_error=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()
