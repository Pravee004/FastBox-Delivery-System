# app.py
# FastBox Mystery Delivery System - Flask Backend Entry Point

import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

from database.db import db
from routes.routes import api

# Load environment variables from .env
load_dotenv()


def create_app():
    """Application factory — creates and configures the Flask app."""
    app = Flask(__name__)

    # ── CORS ─────────────────────────────────────────────
    # Allow requests from React dev server
    CORS(app, origins=["http://localhost:3000", "http://localhost:5173"])

    # ── Database config ───────────────────────────────────
    db_host = os.getenv('DB_HOST', 'localhost')
    db_port = os.getenv('DB_PORT', '3306')
    db_user = os.getenv('DB_USER', 'root')
    db_password = os.getenv('DB_PASSWORD', '')
    db_name = os.getenv('DB_NAME', 'fastbox_db')

    app.config['SQLALCHEMY_DATABASE_URI'] = (
        f"mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"
    )
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'fastbox-dev-key')
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max upload

    # ── Initialize extensions ─────────────────────────────
    db.init_app(app)

    # ── Register blueprints ───────────────────────────────
    app.register_blueprint(api)

    # ── Create tables if they don't exist ─────────────────
    with app.app_context():
        try:
            db.create_all()
            print("✅ Database tables ready.")
        except Exception as e:
            print(f"⚠️  Database connection skipped: {e}")
            print("   (App will still work without MySQL — data stored in-memory)")

    # ── Health check route ────────────────────────────────
    @app.route('/health')
    def health():
        return {'status': 'ok', 'service': 'FastBox API'}, 200

    return app


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5002)
