import re
import sqlite3

import click
from flask import Blueprint, g, jsonify, request
from flask.cli import with_appcontext

from auth.security import admin_required
from bookings.lifecycle import validate_status_transition
from database import get_db

admin_bp = Blueprint("admin", __name__)


def _audit(db, action, target_id):
    db.execute(
        "INSERT INTO audit_events (actor_id, action, target_id) VALUES (?, ?, ?)",
        (g.user["id"], action, target_id),
    )


@admin_bp.get("/bookings")
@admin_required
def bookings():
    status = request.args.get("status", "")
    rows = get_db().execute(
        "SELECT * FROM bookings WHERE (? = '' OR status = ?) ORDER BY id DESC LIMIT ? OFFSET ?",
        (status, status, *_page()),
    ).fetchall()
    return jsonify(bookings=[dict(r) for r in rows])


@admin_bp.patch("/bookings/<int:booking_id>/status")
@admin_required
def update_status(booking_id):
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("status"), str):
        return jsonify(error="Status is required."), 400
    db = get_db()
    booking = db.execute("SELECT status FROM bookings WHERE id = ?", (booking_id,)).fetchone()
    if not booking:
        return jsonify(error="Booking not found."), 404
    try:
        status = validate_status_transition(booking["status"], payload["status"])
    except ValueError as error:
        return jsonify(error=str(error)), 409
    cursor = db.execute(
        "UPDATE bookings SET status = ? WHERE id = ? AND status = ?",
        (status, booking_id, booking["status"]),
    )
    if cursor.rowcount != 1:
        return jsonify(error="Booking changed. Please retry."), 409
    _audit(db, f"booking.status.{status}", booking_id)
    db.commit()
    return jsonify(id=booking_id, status=status)


@admin_bp.get("/providers")
@admin_required
def providers():
    rows = get_db().execute("SELECT * FROM providers ORDER BY name").fetchall()
    return jsonify(providers=[dict(r) for r in rows])


@admin_bp.post("/providers")
@admin_required
def create_provider():
    payload = request.get_json(silent=True)
    payload = payload if isinstance(payload, dict) else {}
    name, service_id = payload.get("name"), payload.get("service_id")
    if not isinstance(name, str) or not name.strip() or type(service_id) is not int:
        return jsonify(error="Name and integer service_id are required."), 400
    db = get_db()
    if not db.execute("SELECT 1 FROM services WHERE id = ?", (service_id,)).fetchone():
        return jsonify(error="Service not found."), 404
    cursor = db.execute(
        "INSERT INTO providers (name, service_id) VALUES (?, ?)",
        (name.strip()[:100], service_id),
    )
    _audit(db, "provider.create", cursor.lastrowid)
    db.commit()
    return jsonify(id=cursor.lastrowid), 201


@admin_bp.get("/audit-events")
@admin_required
def audit_events():
    rows = get_db().execute("SELECT * FROM audit_events ORDER BY id DESC LIMIT ? OFFSET ?", _page()).fetchall()
    return jsonify(events=[dict(r) for r in rows])


@click.command("make-admin")
@click.argument("email")
@with_appcontext
def create_admin_command(email):
    """Promote a registered user to administrator."""
    db = get_db()
    cursor = db.execute("UPDATE users SET role = 'admin' WHERE email = ?", (email.strip(),))
    db.commit()
    if cursor.rowcount != 1:
        raise click.ClickException("No user with that email.")
    click.echo("User is now an administrator.")


def _fetch(table, row_id):
    # table is always a constant from this module, never user input
    return get_db().execute(f"SELECT * FROM {table} WHERE id = ?", (row_id,)).fetchone()


@admin_bp.get("/providers/<int:provider_id>")
@admin_required
def provider_details(provider_id):
    provider = _fetch("providers", provider_id)
    if not provider:
        return jsonify(error="Provider not found."), 404
    return jsonify(provider=dict(provider))


def _payload():
    payload = request.get_json(silent=True)
    return payload if isinstance(payload, dict) else {}


def _text(value, limit=100):
    if isinstance(value, str) and 0 < len(value.strip()) <= limit:
        return value.strip()
    return None


def _update(table, row_id, changes, action):
    # column names come from fixed keys chosen by each caller
    db = get_db()
    assignments = ", ".join(f"{column} = ?" for column in changes)
    db.execute(f"UPDATE {table} SET {assignments} WHERE id = ?", (*changes.values(), row_id))
    _audit(db, action, row_id)
    db.commit()
    return jsonify(dict(_fetch(table, row_id)))


@admin_bp.patch("/providers/<int:provider_id>")
@admin_required
def update_provider(provider_id):
    if not _fetch("providers", provider_id):
        return jsonify(error="Provider not found."), 404
    name = _text(_payload().get("name"))
    if not name:
        return jsonify(error="Name must be 1 to 100 characters."), 400
    return _update("providers", provider_id, {"name": name}, "provider.update")


def _set_active(table, row_id, active, label):
    if not _fetch(table, row_id):
        return jsonify(error=f"{label.title()} not found."), 404
    state = "activate" if active else "deactivate"
    return _update(table, row_id, {"is_active": int(active)}, f"{label}.{state}")


@admin_bp.post("/providers/<int:provider_id>/deactivate")
@admin_required
def deactivate_provider(provider_id):
    return _set_active("providers", provider_id, False, "provider")


@admin_bp.post("/providers/<int:provider_id>/activate")
@admin_required
def activate_provider(provider_id):
    return _set_active("providers", provider_id, True, "provider")


@admin_bp.get("/categories")
@admin_required
def admin_categories():
    rows = get_db().execute("SELECT * FROM service_categories ORDER BY name").fetchall()
    return jsonify(categories=[dict(r) for r in rows])


SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def _slug(value):
    value = _text(value)
    return value if value and SLUG.fullmatch(value) else None


def _insert(table, values, action):
    db = get_db()
    columns = ", ".join(values)
    marks = ", ".join("?" for _ in values)
    try:
        cursor = db.execute(f"INSERT INTO {table} ({columns}) VALUES ({marks})", tuple(values.values()))
    except sqlite3.IntegrityError:
        return jsonify(error="That name or slug already exists."), 409
    _audit(db, action, cursor.lastrowid)
    db.commit()
    return jsonify(id=cursor.lastrowid), 201


@admin_bp.post("/categories")
@admin_required
def create_category():
    data = _payload()
    name, slug = _text(data.get("name")), _slug(data.get("slug"))
    if not name or not slug:
        return jsonify(error="A name and a lowercase slug are required."), 400
    return _insert("service_categories", {"name": name, "slug": slug}, "category.create")


@admin_bp.patch("/categories/<int:category_id>")
@admin_required
def update_category(category_id):
    if not _fetch("service_categories", category_id):
        return jsonify(error="Category not found."), 404
    name = _text(_payload().get("name"))
    if not name:
        return jsonify(error="Name must be 1 to 100 characters."), 400
    try:
        return _update("service_categories", category_id, {"name": name}, "category.update")
    except sqlite3.IntegrityError:
        return jsonify(error="That name already exists."), 409


@admin_bp.post("/categories/<int:category_id>/deactivate")
@admin_required
def deactivate_category(category_id):
    return _set_active("service_categories", category_id, False, "category")


@admin_bp.post("/categories/<int:category_id>/activate")
@admin_required
def activate_category(category_id):
    return _set_active("service_categories", category_id, True, "category")


@admin_bp.get("/services")
@admin_required
def admin_services():
    rows = get_db().execute("SELECT * FROM services ORDER BY name").fetchall()
    return jsonify(services=[dict(r) for r in rows])


def _price(value):
    if type(value) in (int, float) and 0 <= value <= 1_000_000:
        return value
    return None


@admin_bp.post("/services")
@admin_required
def create_service():
    data = _payload()
    name, slug = _text(data.get("name")), _slug(data.get("slug"))
    price, category_id = _price(data.get("price")), data.get("category_id")
    if not name or not slug or price is None or type(category_id) is not int:
        return jsonify(error="name, slug, price and category_id are required."), 400
    if not 0 < category_id < 2**63 or not _fetch("service_categories", category_id):
        return jsonify(error="Category not found."), 404
    values = {"name": name, "slug": slug, "price": price, "category_id": category_id}
    return _insert("services", values, "service.create")


@admin_bp.patch("/services/<int:service_id>")
@admin_required
def update_service(service_id):
    if not _fetch("services", service_id):
        return jsonify(error="Service not found."), 404
    data = _payload()
    validators = {"name": _text, "price": _price}
    changes = {key: check(data[key]) for key, check in validators.items() if key in data}
    if not changes or None in changes.values():
        return jsonify(error="Provide a valid name or price."), 400
    return _update("services", service_id, changes, "service.update")


@admin_bp.post("/services/<int:service_id>/deactivate")
@admin_required
def deactivate_service(service_id):
    return _set_active("services", service_id, False, "service")


@admin_bp.post("/services/<int:service_id>/activate")
@admin_required
def activate_service(service_id):
    return _set_active("services", service_id, True, "service")


def _page():
    limit = request.args.get("limit", 50, type=int)
    offset = request.args.get("offset", 0, type=int)
    return min(max(limit, 1), 100), min(max(offset, 0), 1_000_000)
