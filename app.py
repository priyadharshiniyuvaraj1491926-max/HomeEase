from flask import Flask, jsonify, render_template, request
from config import Config
from database import close_db, init_app as init_database
from services.routes import services_bp
from bookings.routes import bookings_bp
from auth.routes import auth_bp
from admin.routes import admin_bp, create_admin_command
from werkzeug.exceptions import HTTPException


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_object(Config)

    if test_config:
        app.config.update(test_config)

    init_database(app)

    app.register_blueprint(services_bp, url_prefix="/services")
    app.register_blueprint(bookings_bp, url_prefix="/bookings")

    app.register_blueprint(auth_bp, url_prefix="/auth/api")
    app.register_blueprint(admin_bp, url_prefix="/admin/api")
    app.cli.add_command(create_admin_command)
    app.teardown_appcontext(close_db)

    @app.errorhandler(HTTPException)
    def http_error(error):
        return jsonify(error=error.description), error.code

    @app.errorhandler(Exception)
    def server_error(error):
        app.logger.error("Unhandled error: %s", type(error).__name__)
        return jsonify(error="Internal server error."), 500

    @app.after_request
    def security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "same-origin"
        if request.path.startswith(("/auth/", "/admin/", "/bookings/")):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.get("/")
    def home():
        return render_template("services/catalogue.html")

    @app.get("/health")
    def health():
        return jsonify(status="ok")

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=app.config["DEBUG"])