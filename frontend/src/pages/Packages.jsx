import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { Package, Search, Filter, ArrowUpDown } from 'lucide-react';

export default function Packages() {
  const { parsedData, simResult } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filterAgent, setFilterAgent] = useState('all');
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  if (!parsedData) return (
    <div>
      <div className="page-header"><h1 className="page-title">Packages</h1></div>
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div className="empty-title">No packages loaded</div>
          <p className="empty-sub">Upload a JSON file to see packages.</p>
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>Upload JSON</button>
        </div>
      </motion.div>
    </div>
  );

  const logMap = {};
  if (simResult) simResult.delivery_log.forEach(d => { logMap[d.package_id] = d; });

  const agents = simResult ? [...new Set(simResult.delivery_log.map(d => d.agent_id))] : [];

  const all = parsedData.packages
    .filter(p => p.id.toLowerCase().includes(search.toLowerCase()) || p.warehouse_id.toLowerCase().includes(search.toLowerCase()))
    .filter(p => filterAgent === 'all' || logMap[p.id]?.agent_id === filterAgent);

  const totalPages = Math.max(1, Math.ceil(all.length / PER_PAGE));
  const paged = all.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Packages</h1><p className="page-sub">{parsedData.packages.length} packages total</p></div>
        <span className="badge badge-blue"><Package size={11} /> {parsedData.packages.length}</span>
      </div>

      {/* Summary row */}
      {simResult && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 12, marginBottom: 16 }}>
          {[
            ['Total', parsedData.packages.length, '#2563eb'],
            ['Delivered', simResult.total_delivered, '#16a34a'],
            ['Pending', parsedData.packages.length - simResult.total_delivered, '#d97706'],
            ['Avg Distance', (simResult.delivery_log.reduce((a, b) => a + b.total_distance, 0) / simResult.delivery_log.length || 0).toFixed(1), '#7c3aed'],
          ].map(([l, v, c]) => (
            <div key={l} className="metric-card" style={{ '--accent': c }}>
              <div className="metric-label">{l}</div>
              <div className="metric-value" style={{ fontSize: 22 }}>{v}</div>
            </div>
          ))}
        </div>
      )}

      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="section-header" style={{ flexWrap: 'wrap', gap: 8 }}>
          <span className="section-title">Package Log</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div className="search-bar">
              <Search size={13} color="var(--text3)" />
              <input placeholder="Search packages…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
            {agents.length > 0 && (
              <select value={filterAgent} onChange={e => { setFilterAgent(e.target.value); setPage(1); }} style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font)', cursor: 'pointer' }}>
                <option value="all">All Agents</option>
                {agents.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            )}
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Package</th><th>Warehouse</th><th>Destination</th>
                <th>Agent</th><th>Pickup Dist</th><th>Delivery Dist</th><th>Total</th><th>Delay</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((p, i) => {
                const d = logMap[p.id];
                return (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                    <td><strong>{p.id}</strong></td>
                    <td><span className="badge badge-blue">{p.warehouse_id}</span></td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>[{p.destination[0]}, {p.destination[1]}]</td>
                    <td>{d ? <span className="badge badge-gray">{d.agent_id}</span> : '—'}</td>
                    <td style={{ fontSize: 12 }}>{d ? d.pickup_distance.toFixed(2) : '—'}</td>
                    <td style={{ fontSize: 12 }}>{d ? d.delivery_distance.toFixed(2) : '—'}</td>
                    <td style={{ fontWeight: 600 }}>{d ? d.total_distance.toFixed(2) : '—'}</td>
                    <td>{d ? <span className={`badge ${d.delay_seconds > 5 ? 'badge-amber' : 'badge-green'}`}>{d.delay_seconds}s</span> : '—'}</td>
                    <td>{d ? <span className="badge badge-green">✓ Delivered</span> : <span className="badge badge-gray">Pending</span>}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 12, color: 'var(--text2)' }}>
              {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, all.length)} of {all.length}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).filter(n => Math.abs(n - page) <= 2).map(n => (
                <button key={n} className={`btn btn-sm ${n === page ? 'btn-primary' : ''}`} onClick={() => setPage(n)}>{n}</button>
              ))}
              <button className="btn btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
