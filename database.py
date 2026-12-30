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

# Indicative demo starting prices in INR; administrators can update these values.
DEFAULT_CATALOGUE = (
    ("Cleaning", "cleaning", "Home cleaning, deep cleaning, and upholstery care.", (
        ("Basic Home Cleaning", "basic-home-cleaning", "Routine cleaning for everyday living spaces.", 799, 120),
        ("Deep Home Cleaning", "deep-home-cleaning", "Detailed cleaning for rooms, floors, and common areas.", 1499, 240),
        ("Sofa and Upholstery Cleaning", "sofa-upholstery-cleaning", "Refresh sofas and upholstered furniture.", 899, 90),
        ("Kitchen Deep Cleaning", "kitchen-deep-cleaning", "Detailed degreasing and cleaning of kitchen surfaces.", 699, 120),
        ("Move-in / Move-out Cleaning", "move-in-move-out-cleaning", "A detailed clean before moving into or out of a home.", 1899, 240),
    )),
    ("Plumbing", "plumbing", "Repairs and installations for household plumbing.", (
        ("Tap Repair", "tap-repair", "Inspection and repair of a leaking or faulty tap.", 299, 60),
        ("Pipe Leakage Repair", "pipe-leakage-repair", "Find and repair a common household pipe leak.", 499, 60),
        ("Drain Blockage Removal", "drain-blockage-removal", "Clear a common sink or bathroom drain blockage.", 399, 60),
        ("Bathroom Fitting Installation", "bathroom-fitting-installation", "Install a standard bathroom fitting.", 699, 90),
        ("Water Tank Cleaning", "water-tank-cleaning", "Cleaning service for a household water storage tank.", 1499, 180),
    )),
    ("Electrical", "electrical", "Common electrical installation and repair work.", (
        ("Fan Installation", "fan-installation", "Installation of one ceiling fan at an existing point.", 399, 60),
        ("Switch Repair", "switch-repair", "Repair or replacement of a faulty switch.", 199, 30),
        ("Light Installation", "light-installation", "Install a standard light fixture at an existing point.", 249, 45),
        ("Inverter Inspection", "inverter-inspection", "Basic inspection of a home inverter and connections.", 499, 60),
        ("Minor Wiring Repair", "minor-wiring-repair", "Inspection and repair of an accessible minor wiring issue.", 799, 90),
    )),
    ("Painting", "painting", "Painting, touch-ups, and wall refresh services.", (
        ("Single Room Painting", "single-room-painting", "Painting service for one standard room.", 2999, 480),
        ("Wall Touch-up", "wall-touch-up", "Small-area wall paint touch-up for scuffs and marks.", 799, 120),
        ("Full Home Painting Consultation", "full-home-painting-consultation", "On-site assessment and estimate for a full home repaint.", 499, 60),
    )),
    ("Appliance Repair", "appliance-repair", "Maintenance and repair for household appliances.", (
        ("AC Service", "ac-service", "Basic air-conditioner inspection and servicing.", 799, 60),
        ("Washing Machine Repair", "washing-machine-repair", "Inspection and common washing-machine repairs.", 599, 60),
        ("Refrigerator Repair", "refrigerator-repair", "Inspection of common refrigerator cooling issues.", 599, 60),
        ("Microwave Repair", "microwave-repair", "Inspection of common microwave oven faults.", 499, 60),
        ("Geyser Service", "geyser-service", "Basic inspection and servicing of a household water heater.", 599, 60),
    )),
    ("Pest Control", "pest-control", "Home pest inspection and treatment services.", (
        ("General Pest Control", "general-pest-control", "General pest-control treatment for a home.", 999, 120),
        ("Termite Inspection", "termite-inspection", "Inspection for visible signs of termite activity.", 699, 60),
        ("Mosquito Control", "mosquito-control", "Treatment focused on common mosquito breeding areas.", 899, 90),
    )),
    ("Gardening", "gardening", "Garden and outdoor-space maintenance.", (
        ("Garden Maintenance", "garden-maintenance", "Basic trimming, cleaning, and garden upkeep.", 499, 60),
        ("Lawn Care", "lawn-care", "Basic lawn mowing and tidy-up for a small garden.", 699, 90),
    )),
    ("Carpentry", "carpentry", "Furniture, doors, and household woodwork repairs.", (
        ("Furniture Repair", "furniture-repair", "Basic repair for common household furniture issues.", 499, 60),
        ("Door and Handle Repair", "door-handle-repair", "Adjustment or repair of a common door or handle issue.", 299, 45),
        ("Curtain Rod Installation", "curtain-rod-installation", "Install a curtain rod at an existing mounting point.", 399, 60),
    )),
    ("Laundry", "laundry", "Convenient laundry and garment-care services.", (
        ("Wash and Fold", "wash-and-fold", "Everyday clothing wash and fold service, starting price.", 199, 1440),
        ("Ironing Service", "ironing-service", "Ironing for a small bundle of everyday garments.", 149, 60),
    )),
    ("Water Purifier", "water-purifier", "Installation and routine care for home water purifiers.", (
        ("RO Service", "ro-service", "Basic inspection and servicing of a domestic RO purifier.", 499, 60),
        ("Water Purifier Installation", "water-purifier-installation", "Install a purifier at an existing point.", 699, 90),
    )),
    ("Kitchen Care", "kitchen-care", "Care and maintenance for kitchen equipment.", (
        ("Chimney Cleaning", "chimney-cleaning", "Clean accessible filters and surfaces of a kitchen chimney.", 799, 90),
        ("Hob Repair", "hob-repair", "Inspection of common gas hob operating issues.", 499, 60),
    )),
    ("Bathroom Care", "bathroom-care", "Bathroom cleaning and fixture maintenance.", (
        ("Bathroom Deep Cleaning", "bathroom-deep-cleaning", "Detailed cleaning of tiles, fittings, and surfaces.", 499, 90),
        ("Bathroom Silicone Sealing", "bathroom-silicone-sealing", "Refresh a small area of worn bathroom silicone sealing.", 599, 90),
    )),
    ("Moving and Shifting", "moving-shifting", "Help with small home moves and furniture handling.", (
        ("Local Moving Assistance", "local-moving-assistance", "Basic local moving assistance; final quote depends on volume.", 1999, 180),
        ("Furniture Assembly", "furniture-assembly", "Assembly of one standard flat-pack furniture item.", 699, 90),
    )),
    ("Home Security", "home-security", "Basic home security device installation services.", (
        ("CCTV Camera Installation", "cctv-camera-installation", "Installation of one camera at an existing suitable point.", 1499, 120),
        ("Video Doorbell Setup", "video-doorbell-setup", "Setup of a compatible video doorbell.", 699, 60),
    )),
    ("Smart Home", "smart-home", "Setup help for compatible smart home devices.", (
        ("Smart Bulb Setup", "smart-bulb-setup", "Setup and pairing of compatible smart bulbs.", 299, 45),
        ("Smart Speaker Setup", "smart-speaker-setup", "Connect a compatible smart speaker to the home network.", 399, 45),
    )),
    ("Car Care", "car-care", "Convenient basic vehicle cleaning at home.", (
        ("Exterior Car Wash", "exterior-car-wash", "Basic exterior wash for one standard car.", 399, 45),
        ("Car Interior Cleaning", "car-interior-cleaning", "Vacuum and wipe-down of common interior surfaces.", 699, 90),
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
