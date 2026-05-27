import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { Warehouse, Users, Package, CheckCircle2, Zap, TrendingUp, Award, ArrowRight } from 'lucide-react';

function AnimatedNumber({ value, decimals = 0 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseFloat(value) || 0;
    if (end === 0) return;
    const duration = 800;
    const step = 16;
    const inc = (end / (duration / step));
    const timer = setInterval(() => {
      start += inc;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(start);
    }, step);
    return () => clearInterval(timer);
  }, [value]);
  return <>{decimals > 0 ? display.toFixed(decimals) : Math.round(display)}</>;
}

const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2'];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: i => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.35 } })
};

export default function Dashboard() {
  const { parsedData, simResult } = useApp();
  const navigate = useNavigate();

  if (!simResult || !parsedData) return <EmptyDash navigate={navigate} />;

  const { warehouses, agents, packages } = parsedData;
  const { report, best_agent, total_packages, total_delivered } = simResult;
  const rate = total_packages > 0 ? (total_delivered / total_packages * 100) : 0;
  const bestS = best_agent ? report[best_agent] : null;
  const avgEff = Object.values(report).filter(v => v.packages_delivered > 0).reduce((a, b, _, arr) => a + b.efficiency / arr.length, 0);

  const metrics = [
    { label: 'Warehouses', value: warehouses.length, icon: Warehouse, accent: '#2563eb', bg: '#eff4ff' },
    { label: 'Agents', value: agents.length, icon: Users, accent: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Packages', value: total_packages, icon: Package, accent: '#059669', bg: '#f0fdf4' },
    { label: 'Delivered', value: total_delivered, icon: CheckCircle2, accent: '#16a34a', bg: '#dcfce7' },
    { label: 'Best Agent', value: best_agent || '—', icon: Award, accent: '#d97706', bg: '#fffbeb', isText: true },
    { label: 'Avg Efficiency', value: avgEff, icon: Zap, accent: '#0891b2', bg: '#ecfeff', decimals: 2 },
  ];

  // Chart data
  const agentChartData = Object.entries(report)
    .filter(([, v]) => v.packages_delivered > 0)
    .sort((a, b) => a[1].efficiency - b[1].efficiency)
    .map(([id, s]) => ({ name: id, efficiency: +s.efficiency.toFixed(2), distance: +s.total_distance.toFixed(1), packages: s.packages_delivered }));

  const pieData = Object.entries(report)
    .filter(([, v]) => v.packages_delivered > 0)
    .map(([id, s]) => ({ name: id, value: s.packages_delivered }));

  const distLog = simResult.delivery_log.map((d, i) => ({
    name: d.package_id,
    pickup: +d.pickup_distance.toFixed(1),
    delivery: +d.delivery_distance.toFixed(1),
    total: +d.total_distance.toFixed(1),
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
        <p style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text)' }}>{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Simulation complete · {new Date(simResult.generated_at).toLocaleString()}</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/report')}>
          View Full Report <ArrowRight size={14} />
        </button>
      </div>

      {/* Metric cards */}
      <div className="metric-grid" style={{ marginBottom: 20 }}>
        {metrics.map((m, i) => (
          <motion.div
            key={m.label}
            className="metric-card"
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            style={{ '--accent': m.accent }}
          >
            <div className="metric-icon" style={{ background: m.bg }}>
              <m.icon size={18} color={m.accent} />
            </div>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value">
              {m.isText ? m.value : <AnimatedNumber value={m.value} decimals={m.decimals || 0} />}
            </div>
            {m.label === 'Delivered' && (
              <div className="metric-trend trend-up">
                <TrendingUp size={12} /> {rate.toFixed(0)}% delivery rate
              </div>
            )}
            {m.label === 'Avg Efficiency' && (
              <div className="metric-trend trend-neutral">lower = better</div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid-2" style={{ marginBottom: 14 }}>
        {/* Efficiency bar chart */}
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div className="section-header">
            <span className="section-title">Agent Efficiency</span>
            <span className="badge badge-gray">lower = better</span>
          </div>
          <div style={{ padding: '16px 8px 8px' }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={agentChartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text2)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="efficiency" radius={[6, 6, 0, 0]}>
                  {agentChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Package distribution pie */}
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
          <div className="section-header">
            <span className="section-title">Package Distribution</span>
            <span className="badge badge-blue">{total_delivered} delivered</span>
          </div>
          <div style={{ padding: '16px 8px 8px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <ResponsiveContainer width="60%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v + ' pkgs', n]} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {pieData.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1 }}>{d.name}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Delivery distance line chart */}
      <motion.div className="card" style={{ marginBottom: 14 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <div className="section-header">
          <span className="section-title">Delivery Distance Breakdown</span>
          <span className="badge badge-gray">{distLog.length} deliveries</span>
        </div>
        <div style={{ padding: '16px 8px 8px' }}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={distLog}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} interval={distLog.length > 10 ? Math.floor(distLog.length / 8) : 0} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
              <Line type="monotone" dataKey="pickup" stroke="#2563eb" strokeWidth={2} dot={false} name="Pickup" />
              <Line type="monotone" dataKey="delivery" stroke="#7c3aed" strokeWidth={2} dot={false} name="Delivery" />
              <Line type="monotone" dataKey="total" stroke="#059669" strokeWidth={2} dot={false} name="Total" strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Best agent + delivery rate */}
      <div className="grid-2">
        <motion.div className="card card-p" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Award size={16} color="#d97706" />
            <span className="section-title">Best Agent</span>
          </div>
          {bestS ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#d97706,#f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff', boxShadow: '0 4px 12px rgba(217,119,6,0.35)' }}>{best_agent}</div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{best_agent}</div>
                  <div className="badge badge-amber" style={{ marginTop: 4 }}>Most Efficient</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                {[['Packages', bestS.packages_delivered], ['Distance', bestS.total_distance.toFixed(1)], ['Efficiency', bestS.efficiency.toFixed(2)]].map(([l, v]) => (
                  <div key={l} style={{ textAlign: 'center', padding: '10px 8px', background: 'var(--bg)', borderRadius: 8 }}>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{v}</div>
                    <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </>
          ) : <p style={{ color: 'var(--text2)', fontSize: 13 }}>No deliveries yet.</p>}
        </motion.div>

        <motion.div className="card card-p" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <TrendingUp size={16} color="var(--primary)" />
            <span className="section-title">Agent Rankings</span>
          </div>
          {Object.entries(report).sort((a, b) => a[1].efficiency - b[1].efficiency).map(([aid, s], i) => {
            const maxD = Math.max(...Object.values(report).map(r => r.total_distance)) || 1;
            return (
              <div key={aid} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ width: 18, height: 18, borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{aid}</span>
                    <span style={{ fontSize: 11, color: 'var(--text2)' }}>{s.packages_delivered} pkg · eff {s.efficiency.toFixed(1)}</span>
                  </div>
                  <div className="progress">
                    <div className="progress-fill" style={{ width: `${(s.total_distance / maxD * 100).toFixed(1)}%`, background: COLORS[i % COLORS.length] }} />
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

function EmptyDash({ navigate }) {
  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Dashboard</h1><p className="page-sub">FastBox Mystery Delivery System</p></div>
      </div>
      <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="empty-state">
          <div className="empty-icon">🚚</div>
          <div className="empty-title">No simulation data yet</div>
          <p className="empty-sub">Upload a JSON file and run a simulation to see your logistics analytics here.</p>
          <button className="btn btn-primary" onClick={() => navigate('/upload')}>
            <span>Get Started</span> <ArrowRight size={14} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
