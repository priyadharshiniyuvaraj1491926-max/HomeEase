from flask import Flask, jsonify, render_template
from config import Config
from database import close_db, init_app as init_database
from services.routes import services_bp

def create_app(test_config=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if test_config:
        app.config.update(test_config)

    init_database(app)
    app.register_blueprint(services_bp, url_prefix="/services")
    app.teardown_appcontext(close_db)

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
