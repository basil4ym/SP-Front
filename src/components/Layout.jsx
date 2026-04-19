import React from 'react'
import { NavLink } from 'react-router-dom'

export default function Layout({ children, baseUrl, onBaseUrlChange, health, countdown, alertCount, darkMode, onToggleDark }) {
  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-tag">CHE</div>
          <div className="sidebar-logo-title">Air Quality<br />Monitor</div>
          <div className="sidebar-logo-sub">Environmental Intelligence</div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">NAVIGATION</div>

          <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="nav-icon">⊞</span>
            Dashboard
          </NavLink>

          <NavLink to="/alerts" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
            <span className="nav-icon">◈</span>
            Alert Cases
            {alertCount > 0 && <span className="nav-badge">{alertCount}</span>}
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="health-row">
            <div className={`health-dot${health === 'online' ? ' online' : health === 'offline' ? ' offline' : ''}`} />
            <span className="health-label">
              {health === 'online' ? 'Server online' : health === 'offline' ? 'Server offline' : 'Checking…'}
            </span>
            <button
              className="theme-toggle"
              onClick={onToggleDark}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{ marginLeft: 'auto' }}
            >
              {darkMode ? '☀' : '☾'}
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-content">
        <div className="topbar">
          <span className="topbar-title" />
          <div className="topbar-right">
            <div className="server-input-wrap">
              <span className="server-label">SERVER</span>
              <input
                className="server-input"
                value={baseUrl}
                onChange={(e) => onBaseUrlChange(e.target.value)}
              />
            </div>
            <div className="ticker-pill">
              Auto-refresh <span>{countdown}s</span>
            </div>
          </div>
        </div>

        <div className="page-body">{children}</div>
      </div>
    </div>
  )
}
