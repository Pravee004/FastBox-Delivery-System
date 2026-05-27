# utils/distance.py
# Euclidean distance helpers used throughout the simulation

import math


def euclidean_distance(point_a: list, point_b: list) -> float:
    """
    Calculate Euclidean distance between two 2D points.
    Formula: sqrt((x2 - x1)^2 + (y2 - y1)^2)
    """
    return math.sqrt((point_b[0] - point_a[0]) ** 2 + (point_b[1] - point_a[1]) ** 2)


def find_nearest_agent(warehouse_location: list, agents: list) -> dict:
    """
    Find the agent closest to a given warehouse location.
    Returns the agent dict with the minimum distance to the warehouse.
    """
    nearest = None
    min_dist = float('inf')

    for agent in agents:
        dist = euclidean_distance(agent['location'], warehouse_location)
        if dist < min_dist:
            min_dist = dist
            nearest = agent

    return nearest, min_dist
