import sqlite3
import time

from flask import Blueprint, current_app, g, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

from auth.security import login_required
from database import get_db

auth_bp = Blueprint("auth", __name__)
DUMMY_HASH = generate_password_hash("not-a-real-password")
MAX_ATTEMPTS, WINDOW_SECONDS = 10, 300


def _public(user):
    return {key: user[key] for key in ("id", "name", "email", "role")}


def _rate_limited():
    # In memory: per process, and reset on restart.
    attempts = current_app.extensions.setdefault("auth_attempts", {})
    now = time.monotonic()
    key = (request.remote_addr, request.path)
    recent = [t for t in attempts.get(key, []) if now - t < WINDOW_SECONDS]
    attempts[key] = recent + [now]
    return len(recent) >= MAX_ATTEMPTS


def _fields(*names):
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return None
    values = [payload.get(name) for name in names]
    return values if all(isinstance(v, str) for v in values) else None


def _start_session(user):
    session.clear()
    session.permanent = True
    session["user_id"] = user["id"]
    session["version"] = user["session_version"]


@auth_bp.post("/register")
def register():
    if _rate_limited():
        return jsonify(error="Too many attempts. Try again later."), 429
    values = _fields("name", "email", "password")
    if values is None:
        return jsonify(error="Name, email and password are required."), 400
    name, email, password = values[0].strip(), values[1].strip().lower(), values[2]
    if not 1 <= len(name) <= 100:
        return jsonify(error="Name must be 1 to 100 characters."), 400
    if "@" not in email or len(email) > 254:
        return jsonify(error="A valid email is required."), 400
    if not 8 <= len(password) <= 128:
        return jsonify(error="Password must be 8 to 128 characters."), 400

    db = get_db()
    try:
        cursor = db.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            (name, email, generate_password_hash(password)),
        )
        db.commit()
    except sqlite3.IntegrityError:
        return jsonify(error="An account with this email already exists."), 409

    user = db.execute("SELECT * FROM users WHERE id = ?", (cursor.lastrowid,)).fetchone()
    _start_session(user)
    return jsonify(user=_public(user)), 201


@auth_bp.post("/login")
def login():
    if _rate_limited():
        return jsonify(error="Too many attempts. Try again later."), 429
    values = _fields("email", "password")
    if values is None:
        return jsonify(error="Email and password are required."), 400

    user = get_db().execute(
        "SELECT * FROM users WHERE email = ?", (values[0].strip().lower(),)
    ).fetchone()
    stored = user["password_hash"] if user else DUMMY_HASH
    if not check_password_hash(stored, values[1]) or not user:
        return jsonify(error="Invalid email or password."), 401

    _start_session(user)
    return jsonify(user=_public(user))


@auth_bp.get("/me")
@login_required
def me():
    return jsonify(user=_public(g.user))


@auth_bp.patch("/me")
@login_required
def update_me():
    values = _fields("name")
    if values is None:
        return jsonify(error="A name is required."), 400
    name = values[0].strip()
    if not 1 <= len(name) <= 100:
        return jsonify(error="Name must be 1 to 100 characters."), 400

    db = get_db()
    db.execute("UPDATE users SET name = ? WHERE id = ?", (name, g.user["id"]))
    db.commit()
    updated = db.execute("SELECT * FROM users WHERE id = ?", (g.user["id"],)).fetchone()
    return jsonify(user=_public(updated))


@auth_bp.post("/logout")
@login_required
def logout():
    db = get_db()
    db.execute(
        "UPDATE users SET session_version = session_version + 1 WHERE id = ?",
        (g.user["id"],),
    )
    db.commit()
    session.clear()
    return "", 204
