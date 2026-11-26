from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, text

from config import Config, build_sqlalchemy_url
from database import db
from routes import products_bp


def ensure_database_exists(database_name: str) -> None:
    safe_database_name = database_name.replace("]", "]]")
    master_engine = create_engine(build_sqlalchemy_url("master"), isolation_level="AUTOCOMMIT")

    with master_engine.connect() as connection:
        connection.execute(
            text(f"IF DB_ID(N'{safe_database_name}') IS NULL CREATE DATABASE [{safe_database_name}]")
        )

    master_engine.dispose()


def create_app() -> Flask:
    ensure_database_exists(Config.SQLSERVER_DATABASE_NAME)

    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/*": {"origins": "*"}})
    db.init_app(app)
    app.register_blueprint(products_bp)

    with app.app_context():
        db.create_all()

    @app.route("/health", methods=["GET"])
    def health_check():
        return jsonify({"success": True, "message": "API is running."})

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"success": False, "message": "Endpoint not found."}), 404

    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)
