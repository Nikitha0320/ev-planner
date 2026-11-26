import { MapPin, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePlanner } from '../context/usePlanner'
import { Badge } from './ui/Badge'

function Navbar({ title, subtitle, onMenuOpen }) {
  const { selectedLocation, setSelectedLocation } = usePlanner()

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuOpen}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-title-group">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        {selectedLocation ? (
          <div className="active-location-pill" title={selectedLocation.name}>
            <MapPin size={14} />
            <span>{selectedLocation.name}</span>
            <button
              type="button"
              onClick={() => setSelectedLocation(null)}
              aria-label="Clear selected location"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <Link to="/map-planner">
            <Badge variant="neutral">No site selected</Badge>
          </Link>
        )}
      </div>
    </header>
  )
}

export default Navbar
