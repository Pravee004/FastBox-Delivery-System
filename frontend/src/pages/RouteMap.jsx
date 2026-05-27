import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { generateAsciiMap } from '../utils/simulation';
import {
  Warehouse, Package, Route, Activity, Truck, CreditCard, 
  Wrench, FileSpreadsheet, Fuel, Navigation, ZoomIn, ZoomOut, Maximize2
} from 'lucide-react';

const AGENT_COLORS = ['#ea580c', '#3b82f6', '#10b981', '#7c3aed', '#ef4444', '#06b6d4'];

export default function RouteMap() {
  const { parsedData, simResult } = useApp();
  const navigate = useNavigate();
  
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  const [mapStyle, setMapStyle] = useState('streets'); // 'streets' | 'traffic' | 'satellite'

  const mapData = useMemo(() => {
    if (!parsedData || !simResult) return null;
    const { warehouses, agents } = parsedData;
    const log = simResult.delivery_log;

    const wmap = Object.fromEntries(warehouses.map(w => [w.id, w.location]));
    const amap = Object.fromEntries(agents.map(a => [a.id, a.location]));
    const agentColorMap = {};
    agents.forEach((a, i) => { agentColorMap[a.id] = AGENT_COLORS[i % AGENT_COLORS.length]; });

    const allLocs = [...warehouses.map(w => w.location), ...agents.map(a => a.location), ...log.map(d => d.destination)];
    if (!allLocs.length) return null;

    const maxX = Math.max(...allLocs.map(p => p[0])) || 1;
    const maxY = Math.max(...allLocs.map(p => p[1])) || 1;

    const width = 1200;
    const height = 540;
    const padding = 100;

    const scaleX = (x) => padding + (x / maxX) * (width - padding * 2);
    const scaleY = (yVal) => height - padding - (yVal / maxY) * (height - padding * 2);

    return { warehouses, agents, log, wmap, amap, agentColorMap, scaleX, scaleY, width, height };
  }, [parsedData, simResult]);

  useEffect(() => {
    if (parsedData?.agents?.length > 0 && !selectedAgentId) {
      setSelectedAgentId(parsedData.agents[0].id);
    }
  }, [parsedData, selectedAgentId]);

  if (!parsedData || !simResult || !mapData) {
    return (
      <div style={{ padding: '40px', background: '#f8fafc', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', background: '#fff', padding: '32px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <Activity size={32} color="#ea580c" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a' }}>Fleet Map Offline</h3>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '8px 0 20px' }}>No tracking matrix telemetry parsed. Ingest layout JSON parameters to spin up map graphics.</p>
          <button onClick={() => navigate('/upload')} style={{ background: '#ea580c', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>Inbound File Hub</button>
        </div>
      </div>
    );
  }

  const { warehouses, agents, log, wmap, amap, agentColorMap, scaleX, scaleY, width, height } = mapData;
  const { report, best_agent } = simResult;
  const totalDist = log.reduce((a, b) => a + b.total_distance, 0);
  const ascii = generateAsciiMap(warehouses, agents, log);

  const activeAgentId = selectedAgentId || (agents[0]?.id ? agents[0].id : "A1");
  const activeAgentStats = report[activeAgentId] || { packages_delivered: 0, total_distance: 0, efficiency: 0 };

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#f8fafc', color: '#1e293b', fontFamily: 'Inter, system-ui, sans-serif', padding: '16px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* MAP GRID AND FLEET TELEMETRY ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '16px', alignItems: 'start' }}>
        
        {/* MAP PANEL */}
        <div style={{ background: mapStyle === 'satellite' ? '#111827' : '#f4f6f9', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(15,23,42,0.02)', position: 'relative' }}>
          
          {/* HEADER CONTROLS BAR OVERLAY */}
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', flexWrap: 'wrap', gap: '12px', position: 'relative', zIndex: 10 }}>
            <div>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#ea580c' }} />
                Network Spatial Topology Graph Map
              </span>
            </div>

            {/* Map Theme & Scale Selectors */}
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ display: 'flex', background: '#f1f5f9', padding: '2px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                {['streets', 'traffic', 'satellite'].map(style => (
                  <button key={style} onClick={() => setMapStyle(style)} style={{ background: mapStyle === style ? '#fff' : 'transparent', border: 'none', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 600, color: mapStyle === style ? '#ea580c' : '#64748b', cursor: 'pointer', textTransform: 'uppercase' }}>{style}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '2px', background: '#f1f5f9', padding: '2px', borderRadius: '6px' }}>
                <button onClick={() => setZoom(z => Math.min(z + 0.2, 3))} style={{ border: 'none', background: 'transparent', color: '#475569', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ZoomIn size={12} /></button>
                <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))} style={{ border: 'none', background: 'transparent', color: '#475569', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ZoomOut size={12} /></button>
                <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} style={{ border: 'none', background: 'transparent', color: '#475569', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Maximize2 size={12} /></button>
              </div>
            </div>
          </div>

          {/* STATIC MAP CANVAS VIEWPORT */}
          <div style={{ position: 'relative', overflow: 'hidden', height: '430px' }}>
            <div style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`, transformOrigin: 'center center', width: '100%', height: '100%', transition: 'transform 0.15s ease-out' }}>
              <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
                
                {/* MAP WATERWAYS & BASE ASSETS */}
                <rect width={width} height={height} fill={mapStyle === 'satellite' ? '#111827' : '#f8fafc'} />

                <g opacity={mapStyle === 'satellite' ? 0.15 : 1}>
                  <path d={`M -20 180 Q 300 240, 500 160 T 900 240 T ${width + 20} 200 L ${width + 20} 250 Q 900 290, 700 210 T 300 290 T -20 230 Z`} fill="#bae6fd" />
                  <rect x="120" y="40" width="180" height="110" rx="12" fill="#dcfce7" />
                  <rect x="740" y="320" width="220" height="140" rx="16" fill="#dcfce7" />
                  <path d="M 400 60 L 580 40 L 620 140 L 440 160 Z" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="0.5" />
                  <path d="M 180 320 L 340 300 L 360 420 L 200 440 Z" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="0.5" />
                  <path d="M 480 340 L 680 320 L 700 450 L 500 470 Z" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="0.5" />
                </g>

                {/* STREET LAYOUT LINES GRID */}
                <g strokeLinecap="round" strokeLinejoin="round">
                  <g stroke={mapStyle === 'satellite' ? '#374151' : '#e2e8f0'} strokeWidth="4">
                    <line x1="100" y1="0" x2="100" y2={height} />
                    <line x1="420" y1="0" x2="420" y2={height} />
                    <line x1="960" y1="0" x2="960" y2={height} />
                    <line x1="0" y1="80" x2={width} y2="80" />
                    <line x1="0" y1="310" x2={width} y2="310" />
                    <line x1="0" y1="490" x2={width} y2="490" />
                  </g>
                  <g stroke={mapStyle === 'satellite' ? '#4b5563' : '#cbd5e1'} strokeWidth="9">
                    <line x1="0" y1="205" x2={width} y2="205" />
                    <line x1="0" y1="410" x2={width} y2="410" />
                    <line x1="280" y1="0" x2="280" y2={height} />
                    <line x1="750" y1="0" x2="750" y2={height} />
                  </g>
                  <g stroke={mapStyle === 'satellite' ? '#1f2937' : '#ffffff'} strokeWidth="6">
                    <line x1="0" y1="205" x2={width} y2="205" />
                    <line x1="0" y1="410" x2={width} y2="410" />
                    <line x1="280" y1="0" x2="280" y2={height} />
                    <line x1="750" y1="0" x2="750" y2={height} />
                  </g>
                </g>

                {/* TRAFFIC LAYER INDICATION */}
                {mapStyle === 'traffic' && (
                  <g strokeLinecap="round" opacity="0.6">
                    <line x1="280" y1="40" x2="280" y2="180" stroke="#ef4444" strokeWidth="4" />
                    <line x1="320" y1="205" x2="560" y2="205" stroke="#f59e0b" strokeWidth="4" />
                    <line x1="750" y1="240" x2="750" y2="380" stroke="#ef4444" strokeWidth="4" />
                  </g>
                )}

                {/* STATIC MAP ROUTE PATH ROUTING */}
                {log.map((d, index) => {
                  const wLoc = wmap[d.warehouse_id];
                  const aLoc = amap[d.agent_id];
                  const color = agentColorMap[d.agent_id] || '#ea580c';

                  if (!wLoc) return null;
                  
                  const sxW = scaleX(wLoc[0]);
                  const syW = scaleY(wLoc[1]);
                  const sxD = scaleX(d.destination[0]);
                  const syD = scaleY(d.destination[1]);

                  const routePathString = `M ${sxW} ${syW} L ${sxW} ${syD} L ${sxD} ${syD}`;

                  return (
                    <g key={`saas-gps-route-${index}`}>
                      {aLoc && (
                        <line x1={scaleX(aLoc[0])} y1={scaleY(aLoc[1])} x2={sxW} y2={syW} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />
                      )}

                      <path
                        d={routePathString}
                        fill="none"
                        stroke={color}
                        strokeWidth={2.5}
                        opacity={0.7}
                      />
                    </g>
                  );
                })}

                {/* NODE ELEMENTS LAYER */}
                {log.map((d, index) => {
                  const x = scaleX(d.destination[0]);
                  const y = scaleY(d.destination[1]);
                  const hovered = hoveredNode?.id === d.package_id;

                  return (
                    <g key={`pin-${index}`} transform={`translate(${x}, ${y})`} onMouseEnter={() => setHoveredNode({ id: d.package_id, distance: d.total_distance, label: 'Delivery Destination', x, y })} onMouseLeave={() => setHoveredNode(null)} style={{ cursor: 'pointer' }}>
                      <circle r={hovered ? 7 : 5} fill="#ffffff" stroke="#10b981" strokeWidth="2.5" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }} />
                      <circle r="1.5" fill="#10b981" />
                    </g>
                  );
                })}

                {warehouses.map(w => {
                  const x = scaleX(w.location[0]);
                  const y = scaleY(w.location[1]);

                  return (
                    <g key={w.id} transform={`translate(${x}, ${y})`}>
                      <rect x="-12" y="-12" width="24" height="24" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.06))' }} />
                      <Warehouse size={11} color="#0f172a" x="-5.5" y="-5.5" />
                      <text y="-16" textAnchor="middle" fill="#0f172a" fontSize="9px" fontWeight="700" fontFamily="monospace">{w.id}</text>
                    </g>
                  );
                })}

                {agents.map((a, i) => {
                  const x = scaleX(a.location[0]);
                  const y = scaleY(a.location[1]);
                  const isSelected = a.id === selectedAgentId;
                  const color = agentColorMap[a.id] || '#ea580c';

                  return (
                    <g key={a.id} transform={`translate(${x}, ${y})`} onClick={() => setSelectedAgentId(a.id)} style={{ cursor: 'pointer' }}>
                      <circle r="9" fill={isSelected ? color : '#ffffff'} stroke={color} strokeWidth="2.5" style={{ filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.15))' }} />
                      <Truck size={9} color={isSelected ? '#fff' : color} x="-4.5" y="-4.5" />
                    </g>
                  );
                })}

              </svg>
            </div>

            {/* FLOAT DISPLACEMENT CONTEXT HUD METADATA */}
            {hoveredNode && (
              <div style={{ position: 'absolute', left: `${hoveredNode.x - 75}px`, top: `${hoveredNode.y - 90}px`, zIndex: 50, width: '150px', background: '#fff', border: '1px solid #e2e8f0', padding: '10px', borderRadius: '10px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)', pointerEvents: 'none' }}>
                <div style={{ fontSize: '9px', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>{hoveredNode.label}</div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>{hoveredNode.id}</div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>Path Segment: {hoveredNode.distance.toFixed(1)} km</div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR PANEL */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', boxShadow: '0 4px 20px rgba(15,23,42,0.02)', display: 'flex', flexDirection: 'column', gap: '14px', height: '488px', boxSizing: 'border-box' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '4px' }}>Fleet Tracking Roster</span>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a', margin: 0 }}>Active Carriers Feed</h3>
          </div>

          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', fontSize: '11px', color: '#64748b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '6px' }}>
              <Truck size={13} color="#ea580c" />
              <strong style={{ color: '#0f172a', fontSize: '12px' }}>Telemetry: Freight Unit {activeAgentId}</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontFamily: 'monospace' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>COMPLETED JOBS:</span><span style={{ color: '#0f172a', fontWeight: 600 }}>{activeAgentStats.packages_delivered} loads</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>TOTAL RUNTIME:</span><span style={{ color: '#0f172a', fontWeight: 600 }}>{activeAgentStats.total_distance.toFixed(1)} km</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>PERFORMANCE RATIO:</span><span style={{ color: '#ea580c', fontWeight: 700 }}>{activeAgentStats.efficiency.toFixed(3)}</span></div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '2px' }}>
            {agents.map((agent, i) => {
              const active = agent.id === selectedAgentId;
              const statsSpec = report[agent.id];
              return (
                <div key={agent.id} onClick={() => setSelectedAgentId(agent.id)} style={{ padding: '10px', border: active ? '1px solid #ea580c' : '1px solid #e2e8f0', background: active ? 'rgba(234,88,12,0.02)' : '#fff', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: active ? '#ea580c' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: active ? '#fff' : '#64748b', fontSize: '11px', fontWeight: 700, flexShrink: 0 }}>
                    {agent.id}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>Truck Unit {agent.id}</span>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                      <span>{statsSpec?.packages_delivered || 0} dropoffs completed</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* BOTTOM METRICS ANALYTICS PANEL */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.01)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(234,88,12,0.06)', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Route size={16} /></div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Mileage Displaced</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>{totalDist.toFixed(1)} km</div>
          </div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.01)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16,185,129,0.06)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Fuel size={16} /></div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Fuel Factor</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>{(totalDist * 0.32).toFixed(1)} Gal</div>
          </div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.01)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(37,99,235,0.06)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><CreditCard size={16} /></div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Toll Surcharges</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>${(log.length * 4.5).toFixed(2)}</div>
          </div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.01)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(245,158,11,0.06)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Wrench size={16} /></div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Maintenance Health</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#10b981', marginTop: '2px' }}>Nominal (98%)</div>
          </div>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.01)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(124,58,237,0.06)', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><FileSpreadsheet size={16} /></div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>Heuristic Peak</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: '#7c3aed', marginTop: '2px' }}>Unit {best_agent || 'NULL'}</div>
          </div>
        </div>
      </div>

      {/* MATRIX TERMINAL ARRAY [ASCII BLOCK] */}
      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', overflow: 'hidden', marginTop: '4px' }}>
        <div style={{ padding: '10px 16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
            Network Geometry Core Array Matrix Verification Stack
          </span>
          <span style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'monospace' }}>hash: {simResult.session_id?.substring(0, 8)}</span>
        </div>
        <div style={{ margin: 0, padding: '16px', background: '#090d16', color: '#cbd5e1', fontFamily: 'SFMono-Regular, Consolas, monospace', fontSize: '11px', lineHeight: '1.25', overflowX: 'auto' }}>
          <pre style={{ margin: 0, color: '#1f293d', lineHeight: '1.2' }}>
            {ascii.split('\n').map((line, i) => (
              <div key={i}>
                {line.split('').map((char, j) => {
                  let color = '#1a2336';
                  if (char === 'W') color = '#2563eb';
                  if (char === 'A') color = '#ea580c';
                  if (char === 'D') color = '#f59e0b';
                  return <span key={j} style={{ color }}>{char}</span>;
                })}
              </div>
            ))}
          </pre>
        </div>
      </div>

    </div>
  );
}
