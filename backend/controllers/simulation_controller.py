# controllers/simulation_controller.py
# Handles simulation requests from the frontend

from flask import request, jsonify, send_file
from services.simulation_service import run_simulation, save_report_json, export_csv


def simulate():
    """
    POST /api/simulate
    Accepts parsed JSON data, runs simulation, returns full report.
    """
    body = request.get_json()
    if not body or 'data' not in body:
        return jsonify({'error': 'Missing parsed data in request body'}), 400

    parsed_data = body['data']
    add_delays = body.get('add_delays', True)

    # Validate minimal parsed structure
    required_keys = ['warehouses', 'agents', 'packages', 'session_id']
    for key in required_keys:
        if key not in parsed_data:
            return jsonify({'error': f'Missing key in data: {key}'}), 422

    result = run_simulation(parsed_data, add_delays=add_delays)

    # Save JSON report to disk
    report_path = save_report_json(result)

    return jsonify({
        'session_id': result['session_id'],
        'best_agent': result['best_agent'],
        'total_packages': result['total_packages'],
        'total_delivered': result['total_delivered'],
        'report': result['report'],
        'ascii_map': result['ascii_map'],
        'delivery_log': result['delivery_log'],
        'report_file': report_path,
        'generated_at': result['generated_at']
    }), 200


def download_report_json():
    """
    GET /api/report/download/<session_id>
    Returns the saved report.json file for a given session.
    """
    session_id = request.args.get('session_id')
    if not session_id:
        return jsonify({'error': 'session_id required'}), 400

    path = f"reports/report_{session_id[:8]}.json"
    try:
        return send_file(path, as_attachment=True, download_name='report.json')
    except FileNotFoundError:
        return jsonify({'error': 'Report not found'}), 404


def download_report_csv():
    """
    POST /api/report/csv
    Accepts simulation result and returns a CSV file download.
    """
    body = request.get_json()
    if not body:
        return jsonify({'error': 'No data provided'}), 400

    # Re-run simulation to get delivery log, or accept pre-computed result
    if 'delivery_log' in body:
        result = body
    else:
        parsed_data = body.get('data')
        if not parsed_data:
            return jsonify({'error': 'Missing data'}), 400
        result = run_simulation(parsed_data)

    csv_path = export_csv(result)
    return send_file(csv_path, as_attachment=True, download_name='report.csv')
