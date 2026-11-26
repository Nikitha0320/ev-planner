import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Bookmark,
  SlidersHorizontal,
  GitCompareArrows,
  ArrowRight,
  Building2,
  BarChart3,
  Activity,
  Server,
  Clock,
  Compass,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import StatCard from '../components/StatCard'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Banner, EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { useAuth } from '../context/useAuth'
import { usePlanner } from '../context/usePlanner'
import { checkBackend } from '../services/api'

function formatRelativeTime(iso) {
  try {
    const diffSec = Math.max(
      0,
      Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
    )
    if (diffSec < 60) return 'Just now'
    const mins = Math.floor(diffSec / 60)
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    return new Date(iso).toLocaleDateString()
  } catch {
    return ''
  }
}

function Overview() {
  const { user } = useAuth()
  const {
    selectedLocation,
    setSelectedLocation,
    shortlist,
    shortlistLoading,
    shortlistError,
    preferences,
    preferencesLoading,
    recentActivity,
    compareQueue,
  } = usePlanner()

  const [apiHealth, setApiHealth] = useState('checking')

  useEffect(() => {
    let active = true
    checkBackend()
      .then((res) => {
        if (active) {
          setApiHealth(res?.status === 'healthy' ? 'healthy' : 'degraded')
        }
      })
      .catch(() => {
        if (active) setApiHealth('offline')
      })
    return () => {
      active = false
    }
  }, [])

  const quickActions = [
    {
      title: 'Explore Map Planner',
      description: 'Search locations, drop pins, and view nearby EV stations.',
      to: '/map-planner',
      icon: MapPin,
    },
    {
      title: 'Discover Infrastructure',
      description: 'Inspect commercial hubs, parking, and public amenities.',
      to: '/infrastructure',
      icon: Building2,
    },
    {
      title: 'Run Site Analysis',
      description: 'Score coverage gap, commercial density, and road proximity.',
      to: '/site-analysis',
      icon: BarChart3,
    },
    {
      title: 'Compare Candidate Sites',
      description: 'Evaluate 2 to 4 candidate sites side by side.',
      to: '/compare',
      icon: GitCompareArrows,
    },
  ]

  return (
    <AppLayout
      title="Workspace Overview"
      subtitle="Live planning summary, saved shortlist, and active preferences."
    >
      <section className="hero-banner">
        <div className="hero-banner-text">
          <h2>
            Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}
          </h2>
          <p>
            Search locations worldwide, analyze EV charging coverage gaps, and
            curate high-potential sites in your shortlist.
          </p>
        </div>

        <div className="hero-banner-actions">
          <Link to="/map-planner" className="btn btn-emerald btn-md">
            <MapPin size={16} />
            Open Map Planner
            <ArrowRight size={15} />
          </Link>
          <Link
            to="/site-analysis"
            className="btn btn-secondary btn-md"
          >
            Run Site Analysis
          </Link>
        </div>
      </section>

      <section className="grid-4">
        <StatCard
          title="Saved Shortlist"
          value={shortlistLoading ? '—' : String(shortlist.length)}
          description="Sites persisted in your account"
          icon={Bookmark}
          tone="emerald"
          badge={{ text: 'Database', variant: 'emerald' }}
        />

        <StatCard
          title="Preferred Charger"
          value={
            preferencesLoading ? '—' : preferences?.charger_type || 'Any'
          }
          description="Configured in user preferences"
          icon={SlidersHorizontal}
          tone="forest"
          badge={{ text: 'Preferences', variant: 'forest' }}
        />

        <StatCard
          title="Compare Queue"
          value={`${compareQueue.length} / 4`}
          description="Candidate sites queued this session"
          icon={GitCompareArrows}
          tone="info"
          badge={{ text: 'Session', variant: 'info' }}
        />

        <StatCard
          title="Planning API"
          value={
            apiHealth === 'healthy'
              ? 'Online'
              : apiHealth === 'checking'
                ? '...'
                : 'Offline'
          }
          description={
            selectedLocation
              ? `Active: ${selectedLocation.name}`
              : 'No active site selected'
          }
          icon={Server}
          tone={apiHealth === 'offline' ? 'amber' : 'emerald'}
          badge={{
            text: apiHealth === 'healthy' ? 'Connected' : apiHealth,
            variant: apiHealth === 'healthy' ? 'emerald' : 'amber',
          }}
        />
      </section>

      <section className="grid-2">
        <Card>
          <CardHeader
            title="Quick Planning Actions"
            subtitle="Jump directly into core geospatial workflows."
            action={<Activity size={18} color="var(--color-ink-400)" />}
          />
          <CardBody>
            <div className="list-stack">
              {quickActions.map((item) => {
                const Icon = item.icon
                return (
                  <Link key={item.to} to={item.to} className="list-row">
                    <div className="list-row-main">
                      <div className="list-row-icon">
                        <Icon size={18} />
                      </div>
                      <div className="list-row-text">
                        <h4>{item.title}</h4>
                        <p>{item.description}</p>
                      </div>
                    </div>
                    <ArrowRight size={17} color="var(--color-ink-400)" />
                  </Link>
                )
              })}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Saved Locations"
            subtitle="Your persistent shortlist from PostgreSQL."
            action={
              <Link to="/saved-locations" className="btn btn-ghost btn-sm">
                Manage all
              </Link>
            }
          />
          <CardBody>
            {shortlistError && (
              <Banner variant="error">{shortlistError}</Banner>
            )}

            {shortlistLoading ? (
              <LoadingState
                title="Loading saved locations..."
                description="Fetching your shortlist from the server."
              />
            ) : shortlist.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title="No saved locations yet"
                description="Search for a location in Map Planner or add coordinates directly from Saved Locations."
                action={
                  <Link to="/map-planner" className="btn btn-primary btn-sm">
                    <Compass size={15} /> Explore Map Planner
                  </Link>
                }
              />
            ) : (
              <div className="list-stack">
                {shortlist.slice(0, 4).map((site) => (
                  <div key={site.id} className="list-row">
                    <div className="list-row-main">
                      <div className="list-row-icon">
                        <MapPin size={17} />
                      </div>
                      <div className="list-row-text">
                        <h4>{site.name}</h4>
                        <p className="mono">
                          {Number(site.latitude).toFixed(4)},{' '}
                          {Number(site.longitude).toFixed(4)}
                        </p>
                      </div>
                    </div>
                    <div className="list-row-actions">
                      <Link
                        to="/site-analysis"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          setSelectedLocation({
                            name: site.name,
                            latitude: site.latitude,
                            longitude: site.longitude,
                          })
                        }
                      >
                        Analyze
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </section>

      <section className="grid-2">
        <Card>
          <CardHeader
            title="Recent Planning Activity"
            subtitle="Actions recorded during your current browser session."
            action={<Badge variant="neutral">Session Log</Badge>}
          />
          <CardBody>
            {recentActivity.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No session activity yet"
                description="Actions such as location searches, site analyses, and shortlist updates will appear here."
              />
            ) : (
              <div className="list-stack">
                {recentActivity.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="list-row">
                    <div className="list-row-main">
                      <div className="list-row-icon">
                        <Clock size={16} />
                      </div>
                      <div className="list-row-text">
                        <h4>{entry.title}</h4>
                        {entry.coordinates && (
                          <p className="mono">{entry.coordinates}</p>
                        )}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        color: 'var(--color-ink-400)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatRelativeTime(entry.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Planning Insights & Scoring Weights"
            subtitle="Factor breakdown used when evaluating candidate sites."
            action={
              <Link to="/preferences" className="btn btn-ghost btn-sm">
                Edit weights
              </Link>
            }
          />
          <CardBody>
            <div className="list-stack">
              <div className="weight-row">
                <div className="weight-row-top">
                  <span style={{ fontWeight: 600 }}>Coverage Gap</span>
                  <Badge variant="emerald">
                    Preference: {preferences?.coverage_gap ?? 40}% · Engine: 40%
                  </Badge>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${preferences?.coverage_gap ?? 40}%` }}
                  />
                </div>
              </div>

              <div className="weight-row">
                <div className="weight-row-top">
                  <span style={{ fontWeight: 600 }}>Commercial Facilities</span>
                  <Badge variant="forest">
                    Preference: {preferences?.commercial_facilities ?? 35}% · Engine: 35%
                  </Badge>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${preferences?.commercial_facilities ?? 35}%`,
                    }}
                  />
                </div>
              </div>

              <div className="weight-row">
                <div className="weight-row-top">
                  <span style={{ fontWeight: 600 }}>Road Proximity</span>
                  <Badge variant="info">
                    Preference: {preferences?.road_proximity ?? 25}% · Engine: 25%
                  </Badge>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${preferences?.road_proximity ?? 25}%` }}
                  />
                </div>
              </div>

              <p style={{ fontSize: 12.5, color: 'var(--color-ink-500)', marginTop: 4 }}>
                Note: The backend scoring endpoint currently applies fixed
                weights (40% / 35% / 25%) while your saved preferences are
                persisted to your profile for planning configuration.
              </p>
            </div>
          </CardBody>
        </Card>
      </section>
    </AppLayout>
  )
}

export default Overview
