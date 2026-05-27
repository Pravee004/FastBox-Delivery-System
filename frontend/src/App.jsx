import React, { useState, createContext, useContext, useCallback, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import {
  LayoutDashboard, Upload, Users, Package, FileText, Map,
  ChevronLeft, ChevronRight, Sun, Moon, Bell, Search,
  Truck, Settings, LogOut, Activity, MoreHorizontal
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import UploadPage from './pages/Upload';
import Agents from './pages/Agents';
import Packages from './pages/Packages';
import Report from './pages/Report';
import RouteMap from './pages/RouteMap';

export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

const NAV = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, section: 'main' },
  { path: '/upload', label: 'Upload JSON', icon: Upload, section: 'main' },
  { path: '/agents', label: 'Agents', icon: Users, section: 'data' },
  { path: '/packages', label: 'Packages', icon: Package, section: 'data' },
  { path: '/report', label: 'Reports', icon: FileText, section: 'data' },
  { path: '/map', label: 'Route Map', icon: Map, section: 'data' },
];

export default function App() {
  const [parsedData, setParsedData] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [filename, setFilename] = useState('');
  const [theme, setTheme] = useState('light');
  const [collapsed, setCollapsed] = useState(false);

  const toggleTheme = useCallback(() => setTheme(t => t === 'light' ? 'dark' : 'light'), []);

  // Sync theme class to document element for global CSS variables/styling
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, [theme]);

  return (
    <AppContext.Provider value={{ parsedData, setParsedData, simResult, setSimResult, filename, setFilename }}>
      <div className={`app ${theme}`} style={{ width: '100vw', height: '100vh', overflow: 'hidden', display: 'flex' }}>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: theme === 'dark' ? '#1c2333' : '#ffffff',
              color: theme === 'dark' ? '#e6edf3' : '#0d1117',
              border: `1px solid ${theme === 'dark' ? '#30363d' : '#e5e9f2'}`,
              fontSize: '13px',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            }
          }}
        />

        {/* Sidebar */}
        <motion.aside
          className="sidebar"
          animate={{ width: collapsed ? 64 : 240 }}
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Logo */}
          <div className="sidebar-logo">
            <div className="logo-mark">
              <Truck size={17} color="#fff" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}
                >
                  <span className="logo-text">FastBox</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Nav */}
          <nav className="sidebar-nav">
            {['main', 'data'].map(section => (
              <div key={section}>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.div
                      className="nav-section-label"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    >
                      {section === 'main' ? 'Overview' : 'Analytics'}
                    </motion.div>
                  )}
                </AnimatePresence>
                {NAV.filter(n => n.section === section).map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={17} className="nav-icon" />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          transition={{ duration: 0.12 }}
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {!collapsed && item.path === '/upload' && simResult && (
                      <span className="nav-badge">✓</span>
                    )}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          {/* Bottom */}
          <div className="sidebar-bottom">
            <div className="user-card" title={collapsed ? 'Admin' : undefined}>
              <div className="user-avatar">A</div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    <div className="user-name">Admin</div>
                    <div className="user-role">Logistics Manager</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button
              className="collapse-btn"
              onClick={() => setCollapsed(c => !c)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
        </motion.aside>

        {/* Main */}
        <div className="main-area">
          {/* Topbar */}
          <header className="topbar">
            <div className="topbar-search">
              <Search size={14} color="var(--text3)" />
              <input placeholder="Search packages, agents…" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
              {simResult && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', background: 'var(--success-bg)', borderRadius: 6, border: '1px solid rgba(22,163,74,0.2)' }}
                >
                  <Activity size={12} color="var(--success)" />
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--success)' }}>Simulation Active</span>
                </motion.div>
              )}
              <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>
              <button className="icon-btn" title="Notifications">
                <Bell size={15} />
                {simResult && <span className="notif-dot" />}
              </button>
              <div className="user-avatar" style={{ width: 34, height: 34, fontSize: 13, cursor: 'pointer' }}>A</div>
            </div>
          </header>

          {/* Page */}
          <div className="page-content">
            <Routes>
              <Route path="/" element={<PageWrap><Dashboard /></PageWrap>} />
              <Route path="/upload" element={<PageWrap><UploadPage /></PageWrap>} />
              <Route path="/agents" element={<PageWrap><Agents /></PageWrap>} />
              <Route path="/packages" element={<PageWrap><Packages /></PageWrap>} />
              <Route path="/report" element={<PageWrap><Report /></PageWrap>} />
              <Route path="/map" element={<PageWrap><RouteMap /></PageWrap>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </AppContext.Provider>
  );
}

function PageWrap({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}