// simulation.js — client-side simulation engine

export function euclideanDistance(a, b) {
  return Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2));
}

export function parseJSON(data) {
  const warehouses = parseEntityList(data.warehouses || {});
  const agents = parseEntityList(data.agents || {});
  const packages = (data.packages || []).map(p => ({
    id: p.id,
    warehouse_id: p.warehouse_id || p.warehouse,
    destination: p.destination
  }));
  return {
    warehouses, agents, packages,
    session_id: Math.random().toString(36).slice(2, 10)
  };
}

function parseEntityList(raw) {
  if (Array.isArray(raw)) return raw.map(e => ({ id: e.id, location: e.location }));
  return Object.entries(raw).map(([id, loc]) => ({ id, location: loc }));
}

export function runSimulation(parsed, addDelays = true) {
  const { warehouses, agents, packages } = parsed;
  const wmap = Object.fromEntries(warehouses.map(w => [w.id, w.location]));
  const stats = Object.fromEntries(agents.map(a => [a.id, { packages_delivered: 0, total_distance: 0, deliveries: [], location: a.location }]));
  const log = [];

  for (const pkg of packages) {
    const wloc = wmap[pkg.warehouse_id];
    if (!wloc) continue;
    let nearest = null, minD = Infinity;
    for (const a of agents) {
      const d = euclideanDistance(a.location, wloc);
      if (d < minD) { minD = d; nearest = a; }
    }
    if (!nearest) continue;
    const delivD = euclideanDistance(wloc, pkg.destination);
    const total = minD + delivD;
    const delay = addDelays ? Math.floor(Math.random() * 11) : 0;
    const entry = { package_id: pkg.id, agent_id: nearest.id, warehouse_id: pkg.warehouse_id, destination: pkg.destination, pickup_distance: minD, delivery_distance: delivD, total_distance: total, delay_seconds: delay };
    stats[nearest.id].packages_delivered++;
    stats[nearest.id].total_distance += total;
    stats[nearest.id].deliveries.push(entry);
    log.push(entry);
  }

  const report = {};
  for (const [aid, s] of Object.entries(stats)) {
    const eff = s.packages_delivered > 0 ? s.total_distance / s.packages_delivered : 0;
    report[aid] = { packages_delivered: s.packages_delivered, total_distance: s.total_distance, efficiency: eff, deliveries: s.deliveries };
  }

  const active = Object.entries(report).filter(([, v]) => v.packages_delivered > 0);
  const best_agent = active.length ? active.reduce((b, c) => c[1].efficiency < b[1].efficiency ? c : b)[0] : null;

  return { session_id: parsed.session_id, report, best_agent, total_packages: packages.length, total_delivered: log.length, delivery_log: log, generated_at: new Date().toISOString() };
}

export function generateAsciiMap(warehouses, agents, log, size = 24) {
  const grid = Array.from({ length: size }, () => Array(size).fill('.'));
  const all = [...warehouses.map(w => w.location), ...agents.map(a => a.location), ...log.map(d => d.destination)];
  if (!all.length) return 'No data';
  const maxX = Math.max(...all.map(p => p[0])) || 1;
  const maxY = Math.max(...all.map(p => p[1])) || 1;
  const sc = p => [Math.min(Math.round((p[0] / maxX) * (size - 1)), size - 1), Math.min(Math.round((p[1] / maxY) * (size - 1)), size - 1)];
  warehouses.forEach(w => { const [x, y] = sc(w.location); grid[size - 1 - y][x] = 'W'; });
  agents.forEach(a => { const [x, y] = sc(a.location); grid[size - 1 - y][x] = 'A'; });
  log.forEach(d => { const [x, y] = sc(d.destination); if (grid[size - 1 - y][x] === '.') grid[size - 1 - y][x] = 'D'; });
  const lines = ['+' + '─'.repeat(size * 2) + '+'];
  grid.forEach(row => lines.push('│ ' + row.join(' ') + ' │'));
  lines.push('+' + '─'.repeat(size * 2) + '+');
  lines.push('  W = Warehouse   A = Agent   D = Destination');
  return lines.join('\n');
}

export function downloadJSON(result) {
  const r = { best_agent: result.best_agent, total_packages: result.total_packages, total_delivered: result.total_delivered, generated_at: result.generated_at, agents: Object.fromEntries(Object.entries(result.report).map(([id, s]) => [id, { packages_delivered: s.packages_delivered, total_distance: +s.total_distance.toFixed(2), efficiency: +s.efficiency.toFixed(2) }])) };
  trigger(JSON.stringify(r, null, 2), 'report.json', 'application/json');
}

export function downloadCSV(result) {
  const h = 'Package ID,Agent ID,Warehouse ID,Pickup Dist,Delivery Dist,Total Dist,Delay\n';
  const rows = result.delivery_log.map(d => [d.package_id, d.agent_id, d.warehouse_id, d.pickup_distance.toFixed(2), d.delivery_distance.toFixed(2), d.total_distance.toFixed(2), d.delay_seconds].join(',')).join('\n');
  trigger(h + rows, 'fastbox_report.csv', 'text/csv');
}

function trigger(content, name, mime) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name; a.click();
}
