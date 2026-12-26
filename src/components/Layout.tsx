import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../store'

const links = [
  { to: '/app', label: 'Desk' },
  { to: '/app/intake', label: 'Intake' },
  { to: '/app/compliance', label: 'Compliance' },
  { to: '/app/writer', label: 'Writer' },
  { to: '/app/readiness', label: 'Readiness' },
  { to: '/app/budget', label: 'Budget' },
  { to: '/app/tasks', label: 'Tasks' },
  { to: '/app/submissions', label: 'Submissions' },
  { to: '/app/review', label: 'Review' },
  { to: '/app/export', label: 'Export' },
  { to: '/features', label: 'Features' },
  { to: '/admin', label: 'Admin' },
  { to: '/audit', label: 'Audit' },
  { to: '/security', label: 'Security' },
  { to: '/data', label: 'Data' },
  { to: '/architecture', label: 'Architecture' },
  { to: '/documentation', label: 'Docs' },
  { to: '/presentation', label: 'Slides' },
  { to: '/pitchdeck', label: 'Pitch' },
  { to: '/launch', label: 'Launch' },
  { to: '/prompt', label: 'Prompt' },
  { to: '/build', label: 'Build' },
]

export function AppLayout({ showNav = true }: { showNav?: boolean }) {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  if (!showNav) return <Outlet />

  return (
    <div className="app-shell">
      <aside className={`nav${open ? ' open' : ''}`} aria-label="Directory">
        <h1>
          <Link to="/" style={{ color: '#fff', textDecoration: 'none' }}>
            Bidora AI
          </Link>
        </h1>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')} onClick={() => setOpen(false)}>
            {l.label}
          </NavLink>
        ))}
        <p style={{ marginTop: '1rem', fontSize: '0.85rem' }}>Role: {state.currentRole}</p>
      </aside>
      <div className="main">
        <button type="button" className="btn secondary drawer-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          Menu
        </button>
        {state.demoBanner && loc.pathname.startsWith('/app') && (
          <div className="demo-banner">Demo mode — isolated browser storage. Switch role via /demo-user or /demo-admin.</div>
        )}
        <Outlet />
      </div>
    </div>
  )
}