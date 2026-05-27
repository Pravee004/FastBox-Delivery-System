# controllers/upload_controller.py
# Handles JSON file upload, validation, and parsing

import json
import os
from flask import request, jsonify
from utils.json_parser import parse_json_data, validate_json_structure


def upload_json():
    """
    POST /api/upload
    Accepts a JSON file upload, validates it, parses it into normalized format,
    and returns the structured data for simulation.
    """
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400

    if not file.filename.endswith('.json'):
        return jsonify({'error': 'Only .json files are accepted'}), 400

    try:
        raw_content = file.read().decode('utf-8')
        data = json.loads(raw_content)
    except (UnicodeDecodeError, json.JSONDecodeError) as e:
        return jsonify({'error': f'Invalid JSON: {str(e)}'}), 400

    # Validate required structure
    is_valid, error_msg = validate_json_structure(data)
    if not is_valid:
        return jsonify({'error': f'JSON validation failed: {error_msg}'}), 422

    # Save original file
    upload_dir = 'uploads'
    os.makedirs(upload_dir, exist_ok=True)
    save_path = os.path.join(upload_dir, file.filename)
    with open(save_path, 'w') as f:
        f.write(raw_content)

    # Normalize to unified format
    parsed = parse_json_data(data)

    return jsonify({
        'message': 'File uploaded successfully',
        'filename': file.filename,
        'session_id': parsed['session_id'],
        'summary': {
            'warehouses': len(parsed['warehouses']),
            'agents': len(parsed['agents']),
            'packages': len(parsed['packages'])
        },
        'data': parsed
    }), 200
