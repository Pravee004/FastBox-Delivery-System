import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useApp } from '../App';
import { downloadJSON, downloadCSV } from '../utils/simulation';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FileText, Download, Award, TrendingDown, Package, MapPin, Timer, ChevronDown } from 'lucide-react';

const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];

export default function Report() {
  const { simResult } = useApp();
  const navigate = useNavigate();
  const [exportOpen, setExportOpen] = useState(false);

  if (!simResult) return (
    <div>
      <div className="page-header"><h1 className="page-title">Reports</h1></div>
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-title">No report generated</div>
          <p className="empty-sub">Run a simulation to generate a performance report.</p>
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>Upload JSON</button>
        </div>
      </motion.div>
    </div>
  );

  const { report, best_agent, total_packages, total_delivered, delivery_log, generated_at } = simResult;
  const sorted = Object.entries(report).sort((a, b) => a[1].efficiency - b[1].efficiency);
  const totalDist = delivery_log.reduce((a, b) => a + b.total_distance, 0);
  const avgDelay = delivery_log.reduce((a, b) => a + b.delay_seconds, 0) / delivery_log.length || 0;
  const rate = total_packages > 0 ? (total_delivered / total_packages * 100) : 0;

  const chartData = sorted.map(([id, s]) => ({
    name: id,
    efficiency: +s.efficiency.toFixed(2),
    distance: +s.total_distance.toFixed(1),
    packages: s.packages_delivered,
  }));

  const kpis = [
    { label: 'Total Packages', value: total_packages, icon: Package, color: '#2563eb', sub: '100% tracked' },
    { label: 'Delivered', value: total_delivered, icon: Award, color: '#16a34a', sub: `${rate.toFixed(0)}% rate` },
    { label: 'Total Distance', value: totalDist.toFixed(1), icon: MapPin, color: '#7c3aed', sub: 'coordinate units' },
    { label: 'Avg Delay', value: avgDelay.toFixed(1) + 's', icon: Timer, color: '#d97706', sub: 'per delivery' },
    { label: 'Best Agent', value: best_agent || '—', icon: TrendingDown, color: '#059669', sub: 'lowest efficiency score' },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
        <p style={{ fontWeight: 600, marginBottom: 6 }}>{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Simulation Report</h1>
          <p className="page-sub">Generated {new Date(generated_at).toLocaleString()}</p>
        </div>
        <div style={{ position: 'relative' }}>
          <button className="btn btn-primary" onClick={() => setExportOpen(o => !o)}>
            <Download size={14} /> Export <ChevronDown size={13} />
          </button>
          {exportOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              style={{ position: 'absolute', right: 0, top: '110%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: 6, minWidth: 160, zIndex: 50, boxShadow: 'var(--shadow-lg)' }}
            >
              {[['report.json', () => { downloadJSON(simResult); toast.success('report.json downloaded!'); setExportOpen(false); }],
                ['report.csv', () => { downloadCSV(simResult); toast.success('CSV exported!'); setExportOpen(false); }]].map(([l, fn]) => (
                  <button key={l} onClick={fn} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: 13 }}>
                    <FileText size={13} /> {l}
                  </button>
                ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12, marginBottom: 20 }}>
        {kpis.map((k, i) => (
          <motion.div key={k.label} className="metric-card" style={{ '--accent': k.color }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <div className="metric-icon" style={{ background: k.color + '18' }}>
              <k.icon size={18} color={k.color} />
            </div>
            <div className="metric-label">{k.label}</div>
            <div className="metric-value" style={{ fontSize: 22 }}>{k.value}</div>
            <div className="metric-trend trend-neutral">{k.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="section-header"><span className="section-title">Efficiency Comparison</span><span className="badge badge-gray">lower = better</span></div>
          <div style={{ padding: '16px 8px 8px' }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text2)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="efficiency" name="Efficiency" radius={[5, 5, 0, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
          <div className="section-header"><span className="section-title">Total Distance by Agent</span></div>
          <div style={{ padding: '16px 8px 8px' }}>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={chartData} barSize={24} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fill: 'var(--text2)' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="distance" name="Distance" radius={[0, 5, 5, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Agent summary table */}
      <motion.div className="card" style={{ marginBottom: 14 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <div className="section-header"><span className="section-title">Agent Summary</span></div>
        <div className="table-container">
          <table>
            <thead><tr><th>Rank</th><th>Agent</th><th>Packages</th><th>Total Distance</th><th>Efficiency ↑</th><th>Performance</th></tr></thead>
            <tbody>
              {sorted.map(([aid, s], i) => (
                <tr key={aid}>
                  <td>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{i + 1}</div>
                  </td>
                  <td><strong>{aid}</strong> {aid === best_agent && <span style={{ fontSize: 14 }}>⭐</span>}</td>
                  <td>{s.packages_delivered}</td>
                  <td>{s.total_distance.toFixed(2)}</td>
                  <td style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: 13 }}>{s.efficiency.toFixed(2)}</td>
                  <td style={{ minWidth: 120 }}>
                    <div className="progress">
                      <div className="progress-fill" style={{ width: `${(1 - s.efficiency / (Math.max(...sorted.map(([, v]) => v.efficiency)) || 1)) * 100}%`, background: COLORS[i % COLORS.length] }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Delivery log */}
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <div className="section-header">
          <span className="section-title">Delivery Log</span>
          <span className="badge badge-gray">{delivery_log.length} entries</span>
        </div>
        <div className="table-container" style={{ maxHeight: 360, overflowY: 'auto' }}>
          <table>
            <thead><tr><th>Package</th><th>Agent</th><th>Warehouse</th><th>Pickup</th><th>Delivery</th><th>Total</th><th>Delay</th></tr></thead>
            <tbody>
              {delivery_log.map((d, i) => (
                <tr key={i}>
                  <td><strong>{d.package_id}</strong></td>
                  <td><span className="badge badge-blue">{d.agent_id}</span></td>
                  <td><span className="badge badge-gray">{d.warehouse_id}</span></td>
                  <td style={{ fontSize: 12 }}>{d.pickup_distance.toFixed(2)}</td>
                  <td style={{ fontSize: 12 }}>{d.delivery_distance.toFixed(2)}</td>
                  <td style={{ fontWeight: 600 }}>{d.total_distance.toFixed(2)}</td>
                  <td><span className={`badge ${d.delay_seconds > 5 ? 'badge-amber' : 'badge-green'}`}>{d.delay_seconds}s</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
