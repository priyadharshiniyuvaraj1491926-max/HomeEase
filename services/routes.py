import sqlite3
from flask import Blueprint, jsonify, render_template, request
from services import repository

services_bp = Blueprint("services", __name__)

def _price_filter(raw_value, field_name):
    if raw_value in (None, ""):
        return None
    try:
        value = float(raw_value)
        if value < 0:
            raise ValueError
        return value
    except (TypeError, ValueError):
        raise ValueError(f"{field_name} must be a non-negative number.")

@services_bp.get("/")
def catalogue():
    return render_template("services/catalogue.html")

@services_bp.get("/api/categories")
def categories_api():
    try:
        categories = repository.list_categories()
        return jsonify(categories=[dict(row) for row in categories])
    except sqlite3.Error:
        return jsonify(error="Unable to load service categories right now."), 500

@services_bp.get("/api")
def services_api():
    try:
        search = request.args.get("q", "").strip()[:100]
        category = request.args.get("category", "").strip()[:80]
        sort = request.args.get("sort", "name").strip()
        minimum = _price_filter(request.args.get("min_price"), "Minimum price")
        maximum = _price_filter(request.args.get("max_price"), "Maximum price")
        if minimum is not None and maximum is not None and minimum > maximum:
            return jsonify(error="Minimum price cannot be greater than maximum price."), 400
        rows = repository.list_services(search, category, sort, minimum, maximum)
        return jsonify(services=[dict(row) for row in rows], count=len(rows))
    except ValueError as exc:
        return jsonify(error=str(exc)), 400
    except sqlite3.Error:
        return jsonify(error="Unable to load services right now."), 500

@services_bp.get("/<slug>")
def service_detail(slug):
    try:
        service = repository.get_service_by_slug(slug)
    except sqlite3.Error:
        return render_template("services/error.html"), 500
    if service is None:
        return render_template("services/not_found.html"), 404
    return render_template("services/detail.html", service=service)
