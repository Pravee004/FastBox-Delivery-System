# routes/routes.py
# Registers all API route blueprints for the FastBox Flask application

from flask import Blueprint
from controllers.upload_controller import upload_json
from controllers.simulation_controller import simulate, download_report_json, download_report_csv

api = Blueprint('api', __name__, url_prefix='/api')

# ── Upload ──────────────────────────────────────────────
api.add_url_rule('/upload', 'upload_json', upload_json, methods=['POST'])

# ── Simulation ──────────────────────────────────────────
api.add_url_rule('/simulate', 'simulate', simulate, methods=['POST'])

# ── Reports ─────────────────────────────────────────────
api.add_url_rule('/report/download', 'download_report_json', download_report_json, methods=['GET'])
api.add_url_rule('/report/csv', 'download_report_csv', download_report_csv, methods=['POST'])
