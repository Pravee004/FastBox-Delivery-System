# utils/json_parser.py
# Parses and normalizes JSON input files.
# Supports two formats:
#   Format A (base case): agents/warehouses as lists of dicts with 'id' and 'location'
#   Format B (test cases): agents/warehouses as dicts keyed by ID with [x, y] values

import json
import uuid


def parse_json_data(data: dict) -> dict:
    """
    Normalize JSON data into a unified internal format.
    Returns dict with keys: warehouses, agents, packages
    Each warehouse/agent is: {"id": str, "location": [x, y]}
    Each package is: {"id": str, "warehouse_id": str, "destination": [x, y]}
    """
    warehouses = _parse_warehouses(data.get('warehouses', {}))
    agents = _parse_agents(data.get('agents', {}))
    packages = _parse_packages(data.get('packages', []))

    return {
        'warehouses': warehouses,
        'agents': agents,
        'packages': packages,
        'session_id': str(uuid.uuid4())
    }


def _parse_warehouses(raw):
    """Handles both list-of-dicts and dict-of-lists formats."""
    warehouses = []
    if isinstance(raw, dict):
        # Format B: {"W1": [x, y], "W2": [x, y]}
        for wid, loc in raw.items():
            warehouses.append({'id': wid, 'location': loc})
    elif isinstance(raw, list):
        # Format A: [{"id": "W1", "location": [x, y]}]
        for w in raw:
            warehouses.append({'id': w['id'], 'location': w['location']})
    return warehouses


def _parse_agents(raw):
    """Handles both list-of-dicts and dict-of-lists formats."""
    agents = []
    if isinstance(raw, dict):
        for aid, loc in raw.items():
            agents.append({'id': aid, 'location': loc})
    elif isinstance(raw, list):
        for a in raw:
            agents.append({'id': a['id'], 'location': a['location']})
    return agents


def _parse_packages(raw):
    """
    Normalizes package entries.
    Supports 'warehouse_id' or 'warehouse' as the warehouse key.
    """
    packages = []
    if not isinstance(raw, list):
        return packages
    for p in raw:
        warehouse_key = p.get('warehouse_id') or p.get('warehouse')
        packages.append({
            'id': p['id'],
            'warehouse_id': warehouse_key,
            'destination': p['destination']
        })
    return packages


def validate_json_structure(data: dict) -> tuple[bool, str]:
    """
    Validates that required keys are present and non-empty.
    Returns (is_valid, error_message)
    """
    if not isinstance(data, dict):
        return False, "JSON root must be an object"

    if 'warehouses' not in data:
        return False, "Missing 'warehouses' key"
    if 'agents' not in data:
        return False, "Missing 'agents' key"
    if 'packages' not in data:
        return False, "Missing 'packages' key"

    # Check non-empty
    if not data['warehouses']:
        return False, "'warehouses' must not be empty"
    if not data['agents']:
        return False, "'agents' must not be empty"
    if not data['packages']:
        return False, "'packages' must not be empty"

    return True, ""
