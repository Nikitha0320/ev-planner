import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Map,
  Building2,
  BarChart3,
  GitCompareArrows,
  Bookmark,
  SlidersHorizontal,
  LogOut,
  Zap,
  X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'

const NAV_ITEMS = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/map-planner', label: 'Map Planner', icon: Map },
  { to: '/infrastructure', label: 'Infrastructure', icon: Building2 },
  { to: '/site-analysis', label: 'Site Analysis', icon: BarChart3 },
  { to: '/compare', label: 'Compare Locations', icon: GitCompareArrows },
  { to: '/saved-locations', label: 'Saved Locations', icon: Bookmark },
  { to: '/preferences', label: 'Preferences', icon: SlidersHorizontal },
]

function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    if (onClose) onClose()
    navigate('/login')
  }

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : 'EV'

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <Link to="/overview" className="sidebar-brand-link" onClick={onClose}>
            <div className="brand-mark">
              <Zap size={19} />
            </div>
            <div className="brand-text">
              <strong>GridPulse EV</strong>
              <span>Location Planner</span>
            </div>
          </Link>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-body">
          <div>
            <p className="sidebar-group-label">Planning Workspace</p>
            <nav className="sidebar-nav">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </NavLink>
                )
              })}
            </nav>
          </div>
        </div>

        <div className="sidebar-footer">
          {user && (
            <div className="sidebar-user-chip">
              <div className="user-avatar-sm">{initials}</div>
              <div className="user-chip-meta">
                <strong title={user.email}>{user.email}</strong>
                <span>{user.role || 'Planner'}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
