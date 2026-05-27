import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useApp } from '../App';
import { parseJSON, runSimulation } from '../utils/simulation';
import { Upload, FileJson, CheckCircle, XCircle, Play, Loader, Warehouse, Users, Package } from 'lucide-react';

export default function UploadPage() {
  const { setParsedData, setSimResult, setFilename } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef();
  const [drag, setDrag] = useState(false);
  const [alert, setAlert] = useState(null);
  const [preview, setPreview] = useState(null);
  const [delays, setDelays] = useState(true);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('formatA');

  function handleFile(file) {
    if (!file) return;
    if (!file.name.endsWith('.json')) { setAlert({ type: 'error', msg: 'Only .json files are accepted.' }); return; }
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.warehouses || !data.agents || !data.packages) {
          setAlert({ type: 'error', msg: 'Invalid structure: missing warehouses, agents, or packages.' });
          return;
        }
        const parsed = parseJSON(data);
        setAlert({ type: 'success', msg: `${file.name} loaded successfully.` });
        setPreview({ file, parsed });
        setFilename(file.name);
        setParsedData(parsed);
        toast.success(`📂 ${file.name} uploaded!`);
      } catch (err) { setAlert({ type: 'error', msg: 'JSON parse error: ' + err.message }); }
    };
    reader.readAsText(file);
  }

  function simulate() {
    if (!preview) return;
    setLoading(true);
    setTimeout(() => {
      const result = runSimulation(preview.parsed, delays);
      setSimResult(result);
      setLoading(false);
      toast.success('🚀 Simulation complete!');
      navigate('/');
    }, 600);
  }

  const stats = preview ? [
    { label: 'Warehouses', value: preview.parsed.warehouses.length, icon: Warehouse, color: '#2563eb' },
    { label: 'Agents', value: preview.parsed.agents.length, icon: Users, color: '#7c3aed' },
    { label: 'Packages', value: preview.parsed.packages.length, icon: Package, color: '#059669' },
  ] : [];

  const fmtA = `{
  "warehouses": [
    {"id": "W1", "location": [0, 0]}
  ],
  "agents": [
    {"id": "A1", "location": [5, 5]}
  ],
  "packages": [
    {
      "id": "P1",
      "warehouse_id": "W1",
      "destination": [30, 40]
    }
  ]
}`;

  const fmtB = `{
  "warehouses": {
    "W1": [0, 0],
    "W2": [50, 75]
  },
  "agents": {
    "A1": [5, 5],
    "A2": [60, 60]
  },
  "packages": [
    {
      "id": "P1",
      "warehouse": "W1",
      "destination": [30, 40]
    }
  ]
}`;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Upload JSON</h1><p className="page-sub">Load delivery simulation data</p></div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: upload */}
        <div>
          <motion.div className="card" style={{ marginBottom: 14 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="section-header"><span className="section-title">Select File</span></div>
            <div style={{ padding: 20 }}>
              <AnimatePresence>
                {alert && (
                  <motion.div
                    className={`alert alert-${alert.type}`}
                    initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  >
                    {alert.type === 'success' ? <CheckCircle size={15} /> : <XCircle size={15} />}
                    {alert.msg}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div
                className={`upload-zone ${drag ? 'drag' : ''}`}
                whileHover={{ scale: 1.005 }}
                whileTap={{ scale: 0.998 }}
                onClick={() => fileRef.current.click()}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              >
                <motion.div animate={{ y: drag ? -6 : 0 }} transition={{ duration: 0.2 }}>
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--primary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                    <Upload size={24} color="var(--primary)" />
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6, color: 'var(--text)' }}>
                    {drag ? 'Drop your file here' : 'Click to upload or drag & drop'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>Supports base_case.json and test_case_*.json</div>
                </motion.div>
              </motion.div>
              <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
            </div>
          </motion.div>

          {/* Preview card */}
          <AnimatePresence>
            {preview && (
              <motion.div className="card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="section-header">
                  <span className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FileJson size={15} color="var(--primary)" /> {preview.file.name}
                  </span>
                  <span className="badge badge-green"><CheckCircle size={10} /> Valid</span>
                </div>
                <div style={{ padding: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 16 }}>
                    {stats.map(s => (
                      <div key={s.label} style={{ textAlign: 'center', padding: '12px 8px', background: 'var(--bg)', borderRadius: 10, border: '1px solid var(--border)' }}>
                        <s.icon size={18} color={s.color} style={{ margin: '0 auto 6px' }} />
                        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>{s.value}</div>
                        <div style={{ fontSize: 11, color: 'var(--text2)' }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, cursor: 'pointer', marginBottom: 16, padding: '10px 12px', background: 'var(--bg)', borderRadius: 8 }}>
                    <input type="checkbox" checked={delays} onChange={e => setDelays(e.target.checked)} style={{ accentColor: 'var(--primary)' }} />
                    <span style={{ fontWeight: 500 }}>Add random delivery delays</span>
                    <span style={{ color: 'var(--text3)', fontSize: 12 }}>(0–10s)</span>
                  </label>

                  <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }} onClick={simulate} disabled={loading}>
                    {loading ? <><Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> Running...</> : <><Play size={14} /> Run Simulation</>}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: format guide */}
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="section-header"><span className="section-title">Supported Formats</span></div>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
            {[['formatA', 'Format A — Base Case'], ['formatB', 'Format B — Test Cases']].map(([k, l]) => (
              <button key={k} onClick={() => setActiveTab(k)} style={{ flex: 1, padding: '10px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', background: 'none', color: activeTab === k ? 'var(--primary)' : 'var(--text2)', borderBottom: activeTab === k ? '2px solid var(--primary)' : '2px solid transparent', transition: 'all 0.15s', fontFamily: 'var(--font)' }}>
                {l}
              </button>
            ))}
          </div>
          <div style={{ padding: 16 }}>
            <pre style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, fontSize: 12, fontFamily: "'JetBrains Mono','Fira Code',monospace", color: 'var(--text)', overflow: 'auto', lineHeight: 1.6 }}>
              {activeTab === 'formatA' ? fmtA : fmtB}
            </pre>
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--primary-bg)', borderRadius: 8, border: '1px solid var(--primary-border)' }}>
              <p style={{ fontSize: 12, color: 'var(--primary)', lineHeight: 1.5 }}>
                {activeTab === 'formatA'
                  ? '✓ Use warehouse_id as the package warehouse key. Agents and warehouses are arrays of objects with id and location.'
                  : '✓ Use warehouse as the package warehouse key. Agents and warehouses are objects keyed by their ID with [x, y] arrays.'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
