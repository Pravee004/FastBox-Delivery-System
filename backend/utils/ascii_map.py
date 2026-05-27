# utils/ascii_map.py
# Generates an ASCII grid map showing warehouse, agent, and destination positions

def generate_ascii_map(warehouses, agents, deliveries, grid_size=20):
    """
    Renders a 2D ASCII grid with:
      W = Warehouse
      A = Agent starting position
      D = Delivery destination
    Coordinates are scaled to fit within grid_size x grid_size.
    """
    grid = [['.' for _ in range(grid_size)] for _ in range(grid_size)]

    # Collect all coordinates for normalization
    all_points = []
    for w in warehouses:
        all_points.append(w['location'])
    for a in agents:
        all_points.append(a['location'])
    for d in deliveries:
        all_points.append(d['destination'])

    if not all_points:
        return "No data to visualize."

    # Find bounds
    max_x = max(p[0] for p in all_points) or 1
    max_y = max(p[1] for p in all_points) or 1

    def scale(point):
        """Scale a point to fit within the grid."""
        sx = int((point[0] / max_x) * (grid_size - 1))
        sy = int((point[1] / max_y) * (grid_size - 1))
        return min(sx, grid_size - 1), min(sy, grid_size - 1)

    # Place warehouses
    for w in warehouses:
        gx, gy = scale(w['location'])
        grid[grid_size - 1 - gy][gx] = 'W'

    # Place agents
    for a in agents:
        gx, gy = scale(a['location'])
        grid[grid_size - 1 - gy][gx] = 'A'

    # Place destinations
    for d in deliveries:
        gx, gy = scale(d['destination'])
        if grid[grid_size - 1 - gy][gx] == '.':
            grid[grid_size - 1 - gy][gx] = 'D'

    # Build string output
    lines = []
    lines.append('+' + '-' * grid_size + '+')
    for row in grid:
        lines.append('|' + ''.join(row) + '|')
    lines.append('+' + '-' * grid_size + '+')
    lines.append('Legend: W=Warehouse  A=Agent  D=Destination')

    return '\n'.join(lines)
