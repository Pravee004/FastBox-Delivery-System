# services/simulation_service.py
# Core delivery simulation logic for FastBox.
# Assigns packages to nearest agents and computes travel distances.

import random
import json
import os
from datetime import datetime

from utils.distance import euclidean_distance, find_nearest_agent
from utils.ascii_map import generate_ascii_map


def run_simulation(parsed_data: dict, add_delays: bool = True) -> dict:
    """
    Run a full delivery simulation.
    Steps:
      1. Build lookup maps for warehouses and agents
      2. Assign each package to the nearest agent (by warehouse proximity)
      3. Compute distances: agent → warehouse → destination
      4. Aggregate per-agent statistics
      5. Build and return the final report dict
    """
    warehouses = parsed_data['warehouses']
    agents = parsed_data['agents']
    packages = parsed_data['packages']
    session_id = parsed_data['session_id']

    # Build warehouse lookup: id -> location
    warehouse_map = {w['id']: w['location'] for w in warehouses}

    # Initialize per-agent stats
    agent_stats = {
        a['id']: {
            'packages_delivered': 0,
            'total_distance': 0.0,
            'deliveries': [],
            'location': a['location']
        }
        for a in agents
    }

    delivery_log = []

    # Process each package
    for pkg in packages:
        warehouse_id = pkg['warehouse_id']
        destination = pkg['destination']

        if warehouse_id not in warehouse_map:
            # Skip packages referencing unknown warehouses
            continue

        warehouse_loc = warehouse_map[warehouse_id]

        # Find nearest agent to the warehouse
        nearest_agent, pickup_dist = find_nearest_agent(warehouse_loc, agents)
        agent_id = nearest_agent['id']

        # Delivery distance: warehouse → destination
        delivery_dist = euclidean_distance(warehouse_loc, destination)
        total_dist = pickup_dist + delivery_dist

        # Optional random delay (0–10 seconds)
        delay = random.randint(0, 10) if add_delays else 0

        # Update agent stats
        agent_stats[agent_id]['packages_delivered'] += 1
        agent_stats[agent_id]['total_distance'] += total_dist
        agent_stats[agent_id]['deliveries'].append({
            'package_id': pkg['id'],
            'warehouse_id': warehouse_id,
            'destination': destination,
            'pickup_distance': round(pickup_dist, 2),
            'delivery_distance': round(delivery_dist, 2),
            'total_distance': round(total_dist, 2),
            'delay_seconds': delay
        })

        delivery_log.append({
            'session_id': session_id,
            'package_id': pkg['id'],
            'agent_id': agent_id,
            'warehouse_id': warehouse_id,
            'pickup_distance': pickup_dist,
            'delivery_distance': delivery_dist,
            'total_distance': total_dist,
            'delay_seconds': delay,
            'destination': destination
        })

    # Build per-agent summary with efficiency score
    # Efficiency = total_distance / packages_delivered (lower is better)
    report = {}
    for aid, stats in agent_stats.items():
        delivered = stats['packages_delivered']
        dist = stats['total_distance']
        efficiency = round(dist / delivered, 2) if delivered > 0 else 0.0
        report[aid] = {
            'packages_delivered': delivered,
            'total_distance': round(dist, 2),
            'efficiency': efficiency,
            'deliveries': stats['deliveries']
        }

    # Find best agent (lowest efficiency score among those with deliveries)
    active_agents = {k: v for k, v in report.items() if v['packages_delivered'] > 0}
    best_agent = min(active_agents, key=lambda a: active_agents[a]['efficiency']) if active_agents else None

    # Generate ASCII map
    ascii_map = generate_ascii_map(warehouses, agents, delivery_log)

    result = {
        'session_id': session_id,
        'report': report,
        'best_agent': best_agent,
        'total_packages': len(packages),
        'total_delivered': sum(v['packages_delivered'] for v in report.values()),
        'delivery_log': delivery_log,
        'ascii_map': ascii_map,
        'generated_at': datetime.utcnow().isoformat()
    }

    return result


def save_report_json(result: dict, reports_dir: str = 'reports') -> str:
    """Saves the simulation report to a JSON file and returns the file path."""
    os.makedirs(reports_dir, exist_ok=True)
    filename = f"report_{result['session_id'][:8]}.json"
    filepath = os.path.join(reports_dir, filename)

    # Build clean report (exclude raw delivery_log for brevity)
    clean_report = {
        'session_id': result['session_id'],
        'best_agent': result['best_agent'],
        'total_packages': result['total_packages'],
        'total_delivered': result['total_delivered'],
        'generated_at': result['generated_at'],
        'agents': result['report']
    }

    with open(filepath, 'w') as f:
        json.dump(clean_report, f, indent=2)

    return filepath


def export_csv(result: dict, reports_dir: str = 'reports') -> str:
    """Exports the delivery log to a CSV file and returns the file path."""
    import csv
    os.makedirs(reports_dir, exist_ok=True)
    filename = f"report_{result['session_id'][:8]}.csv"
    filepath = os.path.join(reports_dir, filename)

    with open(filepath, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Package ID', 'Agent ID', 'Warehouse ID',
            'Pickup Distance', 'Delivery Distance', 'Total Distance', 'Delay (s)'
        ])
        for d in result['delivery_log']:
            writer.writerow([
                d['package_id'], d['agent_id'], d['warehouse_id'],
                round(d['pickup_distance'], 2), round(d['delivery_distance'], 2),
                round(d['total_distance'], 2), d['delay_seconds']
            ])

    return filepath
