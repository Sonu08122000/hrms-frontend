import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
// import React from 'react'
import {
  LayoutDashboard, Users, ClipboardCheck, Briefcase,
  Menu, X, ChevronRight, AlertCircle
} from 'lucide-react'

// ── Spinner ────────────────────────────────────────────────────────────────
export function Spinner({ large = false }) {
  return <div className={large ? 'spinner spinner-lg' : 'spinner'} />
}

// ── Loading Screen ─────────────────────────────────────────────────────────
export function LoadingScreen() {
  return (
    <div className="loading-screen">
      <Spinner large />
      <span>Loading...</span>
    </div>
  )
}

// ── Error Banner ───────────────────────────────────────────────────────────
export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertCircle size={15} color="var(--red)" style={{ flexShrink: 0 }} />
        <p>{message}</p>
      </div>
      {onRetry && <button className="error-retry" onClick={onRetry}>Retry</button>}
    </div>
  )
}

// ── Empty State ────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={26} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

// ── Page Header ────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ── Badge ──────────────────────────────────────────────────────────────────
export function Badge({ status }) {
  return status === 'Present' ? (
    <span className="badge badge-present">
      <span className="badge-dot" />Present
    </span>
  ) : (
    <span className="badge badge-absent">
      <span className="badge-dot" />Absent
    </span>
  )
}

// ── Avatar initials ────────────────────────────────────────────────────────
export function Avatar({ name }) {
  const initials = name
    ?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'
  return <div className="avatar">{initials}</div>
}

// ── Modal ──────────────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null
  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal anim-up">
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

// ── Confirm Dialog ─────────────────────────────────────────────────────────
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, loading }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="confirm-msg">{message}</p>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
        <button className="btn-delete" onClick={onConfirm} disabled={loading}>
          {loading ? <Spinner /> : null}
          Delete
        </button>
      </div>
    </Modal>
  )
}

// ── Sidebar ────────────────────────────────────────────────────────────────
const NAV = [
  { to: '/',           label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/employees',  label: 'Employees', icon: Users },
  { to: '/attendance', label: 'Attendance', icon: ClipboardCheck },
]

function SidebarContent({ onClose }) {
  const location = useLocation()
  const isActive = (to, exact) =>
    exact ? location.pathname === to : location.pathname.startsWith(to)

  return (
    <>
      <div className="sidebar-logo">
        <div className="logo-icon"><Briefcase size={18} /></div>
        <div className="logo-text">
          <strong>HRMS Lite</strong>
          <span>Admin Portal</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', display: 'flex' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="nav">
        <div className="nav-label">Navigation</div>
        {NAV.map(({ to, label, icon: Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            className={`nav-item ${isActive(to, exact) ? 'active' : ''}`}
            onClick={onClose}
          >
            <Icon size={16} />
            {label}
            {isActive(to, exact) && <ChevronRight size={13} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-version">v1.0.0 · Single admin mode</div>
      </div>
    </>
  )
}

export function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="app-shell">
      {/* Mobile toggle */}
      <button className="mobile-toggle" onClick={() => setMobileOpen(true)}>
        <Menu size={18} />
      </button>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <SidebarContent onClose={() => setMobileOpen(false)} />
      </aside>

      {/* Main */}
      <main className="main-content anim-fade">{children}</main>
    </div>
  )
}
