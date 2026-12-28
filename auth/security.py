from functools import wraps

from flask import g, jsonify, session

from database import get_db


def current_user():
    user = get_db().execute(
        "SELECT * FROM users WHERE id = ?", (session.get("user_id"),)
    ).fetchone()
    if user and user["session_version"] == session.get("version"):
        return user
    return None


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        g.user = current_user()
        if g.user is None:
            return jsonify(error="Authentication required."), 401
        return view(*args, **kwargs)

    return wrapped


def admin_required(view):
    @wraps(view)
    @login_required
    def wrapped(*args, **kwargs):
        if g.user["role"] != "admin":
            return jsonify(error="Administrator access required."), 403
        return view(*args, **kwargs)

    return wrapped
