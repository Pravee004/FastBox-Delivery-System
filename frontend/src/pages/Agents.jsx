import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { Users, Search, ArrowUpDown, Award, TrendingDown } from 'lucide-react';

export default function Agents() {
  const { parsedData, simResult } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('id');
  const [sortDir, setSortDir] = useState('asc');

  if (!parsedData) return (
    <div>
      <div className="page-header"><h1 className="page-title">Agents</h1></div>
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="empty-state">
          <div className="empty-icon">👤</div>
          <div className="empty-title">No agents loaded</div>
          <p className="empty-sub">Upload a JSON file to see delivery agents.</p>
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>Upload JSON</button>
        </div>
      </motion.div>
    </div>
  );

  const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];

  const agents = parsedData.agents.map(a => {
    const s = simResult?.report?.[a.id];
    return { ...a, stats: s, isBest: simResult?.best_agent === a.id };
  });

  const filtered = agents
    .filter(a => a.id.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let va = sortKey === 'id' ? a.id : (a.stats?.[sortKey] ?? 0);
      let vb = sortKey === 'id' ? b.id : (b.stats?.[sortKey] ?? 0);
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      return sortDir === 'asc' ? va - vb : vb - va;
    });

  function toggleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }

  const maxDist = simResult ? Math.max(...Object.values(simResult.report).map(r => r.total_distance), 1) : 1;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Agents</h1><p className="page-sub">{agents.length} delivery agents in this session</p></div>
        <span className="badge badge-blue"><Users size={11} /> {agents.length} agents</span>
      </div>

      {/* Agent profile cards */}
      {simResult && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 20 }}>
          {agents.filter(a => a.stats?.packages_delivered > 0).sort((a, b) => (a.stats?.efficiency ?? 999) - (b.stats?.efficiency ?? 999)).map((a, i) => (
            <motion.div key={a.id} className="card card-p" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
              style={{ '--accent': a.isBest ? '#d97706' : COLORS[i % COLORS.length], borderTop: `3px solid ${a.isBest ? '#d97706' : COLORS[i % COLORS.length]}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: a.isBest ? 'linear-gradient(135deg,#d97706,#f59e0b)' : `linear-gradient(135deg,${COLORS[i % COLORS.length]},${COLORS[(i + 1) % COLORS.length]})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff' }}>{a.id}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.id} {a.isBest ? '⭐' : ''}</div>
                  <span className={`badge ${a.isBest ? 'badge-amber' : 'badge-blue'}`} style={{ fontSize: 10 }}>{a.isBest ? 'Best' : `Rank #${i + 1}`}</span>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[['Packages', a.stats.packages_delivered], ['Distance', a.stats.total_distance.toFixed(1)], ['Efficiency', a.stats.efficiency.toFixed(2)]].map(([l, v]) => (
                  <div key={l} style={{ background: 'var(--bg)', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{v}</div>
                    <div style={{ fontSize: 10, color: 'var(--text2)' }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                  <span>Distance share</span>
                  <span>{(a.stats.total_distance / maxDist * 100).toFixed(0)}%</span>
                </div>
                <div className="progress">
                  <div className="progress-fill" style={{ width: `${(a.stats.total_distance / maxDist * 100).toFixed(1)}%`, background: a.isBest ? '#d97706' : COLORS[i % COLORS.length] }} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Table */}
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="section-header">
          <span className="section-title">All Agents</span>
          <div className="search-bar" style={{ width: 200 }}>
            <Search size={13} color="var(--text3)" />
            <input placeholder="Search agents…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {[['id', 'Agent'], ['location', 'Location'], ['packages_delivered', 'Packages'], ['total_distance', 'Distance'], ['efficiency', 'Efficiency'], ['', 'Status']].map(([k, l]) => (
                  <th key={l} onClick={() => k && toggleSort(k)} style={{ cursor: k ? 'pointer' : 'default' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{l} {k && <ArrowUpDown size={11} />}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((a, i) => (
                <motion.tr key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: a.isBest ? 'linear-gradient(135deg,#d97706,#f59e0b)' : 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: a.isBest ? '#fff' : 'var(--primary)' }}>{a.id.replace('A', '')}</div>
                      <strong>{a.id}</strong> {a.isBest && <span style={{ fontSize: 14 }}>⭐</span>}
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>[{a.location[0]}, {a.location[1]}]</td>
                  <td>{a.stats ? a.stats.packages_delivered : <span style={{ color: 'var(--text3)' }}>—</span>}</td>
                  <td>{a.stats ? a.stats.total_distance.toFixed(2) : <span style={{ color: 'var(--text3)' }}>—</span>}</td>
                  <td>
                    {a.stats ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                        {a.isBest && <TrendingDown size={13} color="var(--success)" />}
                        {a.stats.efficiency.toFixed(2)}
                      </span>
                    ) : <span style={{ color: 'var(--text3)' }}>—</span>}
                  </td>
                  <td>
                    {a.stats?.packages_delivered > 0
                      ? <span className="badge badge-green">Active</span>
                      : <span className="badge badge-gray">Standby</span>}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
