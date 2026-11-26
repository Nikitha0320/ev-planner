import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  MapPin,
  Search,
  Route,
  Gauge,
  Compass,
  RefreshCw,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Banner, EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { usePlanner } from '../context/usePlanner'
import {
  getInfrastructureCategories,
  getNearbyInfrastructure,
  getInfrastructureSummary,
} from '../services/infrastructureService'
import { getTrafficInfo } from '../services/planningService'
import { searchLocations } from '../services/locationService'

const InteractiveMap = lazy(() => import('../components/map/InteractiveMap'))

const CATEGORY_LABELS = {
  all: 'All Categories (Summary)',
  shopping_malls: 'Shopping Malls',
  supermarkets: 'Supermarkets',
  parking: 'Car Parking',
  restaurants: 'Restaurants',
  cafes: 'Cafes',
  hotels: 'Hotels',
  offices: 'Offices',
  fuel_stations: 'Fuel Stations',
  hospitals: 'Hospitals',
  ev_charging_stations: 'EV Charging',
}

function formatCategoryLabel(key) {
  return (
    CATEGORY_LABELS[key] ||
    key.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  )
}

function InfrastructurePage() {
  const { selectedLocation, setSelectedLocation, recordActivity } = usePlanner()

  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [radiusMeters, setRadiusMeters] = useState(1000)

  const [places, setPlaces] = useState([])
  const [summaryData, setSummaryData] = useState(null)
  const [categoryMeta, setCategoryMeta] = useState(null)
  const [trafficData, setTrafficData] = useState(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [quickQuery, setQuickQuery] = useState('')
  const [quickResults, setQuickResults] = useState([])
  const [quickLoading, setQuickLoading] = useState(false)

  useEffect(() => {
    getInfrastructureCategories()
      .then((res) => {
        const keys = Object.keys(res?.categories || {})
        setCategories(keys)
      })
      .catch(() => {
        setCategories(Object.keys(CATEGORY_LABELS).filter((k) => k !== 'all'))
      })
  }, [])

  const fetchInfrastructure = useCallback(async () => {
    if (!selectedLocation) return
    setLoading(true)
    setError('')

    const infraPromise =
      selectedCategory === 'all'
        ? getInfrastructureSummary({
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude,
            radius: Math.min(radiusMeters, 5000),
            pageSize: 100,
            maxPages: 1,
          })
        : getNearbyInfrastructure({
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude,
            category: selectedCategory,
            radius: radiusMeters,
            pageSize: 100,
            maxPages: 1,
          })

    const trafficPromise = getTrafficInfo({
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude,
    })

    const [infraRes, trafficRes] = await Promise.allSettled([
      infraPromise,
      trafficPromise,
    ])

    if (infraRes.status === 'fulfilled') {
      const payload = infraRes.value
      setPlaces(payload?.places || [])
      if (selectedCategory === 'all') {
        setSummaryData(payload)
        setCategoryMeta(null)
      } else {
        setCategoryMeta(payload)
        setSummaryData(null)
      }
    } else {
      setPlaces([])
      setSummaryData(null)
      setCategoryMeta(null)
      setError(
        infraRes.reason?.message || 'Unable to load infrastructure data.'
      )
    }

    if (trafficRes.status === 'fulfilled') {
      setTrafficData(trafficRes.value)
    } else {
      setTrafficData(null)
    }

    setLoading(false)
  }, [selectedLocation, selectedCategory, radiusMeters])

  useEffect(() => {
    if (!selectedLocation) return undefined
    const timer = setTimeout(() => {
      fetchInfrastructure()
    }, 0)
    return () => clearTimeout(timer)
  }, [selectedLocation, fetchInfrastructure])

  async function handleQuickSearch(event) {
    event.preventDefault()
    if (quickQuery.trim().length < 2) return
    setQuickLoading(true)
    try {
      const res = await searchLocations({ query: quickQuery, limit: 5 })
      setQuickResults(res?.locations || [])
    } catch {
      setQuickResults([])
    } finally {
      setQuickLoading(false)
    }
  }

  function pickLocation(loc) {
    const picked = {
      name: loc.name || loc.full_address || 'Selected Location',
      full_address: loc.full_address || '',
      latitude: Number(loc.latitude),
      longitude: Number(loc.longitude),
    }
    setSelectedLocation(picked)
    setQuickResults([])
    recordActivity({
      type: 'infrastructure_select',
      title: `Explored infrastructure near "${picked.name}"`,
    })
  }

  return (
    <AppLayout
      title="Infrastructure Discovery"
      subtitle="Explore commercial amenities, public facilities, and road telemetry around your target site."
    >
      <Card>
        <CardBody>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <form
              onSubmit={handleQuickSearch}
              style={{
                display: 'flex',
                gap: 10,
                flex: '1 1 320px',
                maxWidth: 520,
              }}
            >
              <div className="input-wrap" style={{ flex: 1 }}>
                <Search size={16} />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Switch location (e.g. Seattle, Pune, Berlin)..."
                  aria-label="Search location for infrastructure"
                />
              </div>
              <Button type="submit" variant="secondary" disabled={quickLoading}>
                {quickLoading ? 'Finding...' : 'Find'}
              </Button>
            </form>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <label
                htmlFor="infra-radius"
                style={{ fontSize: 13, fontWeight: 600 }}
              >
                Radius
              </label>
              <select
                id="infra-radius"
                className="select-control"
                style={{ width: 120 }}
                value={radiusMeters}
                onChange={(e) => setRadiusMeters(Number(e.target.value))}
              >
                <option value={500}>500 m</option>
                <option value={1000}>1,000 m</option>
                <option value={2500}>2,500 m</option>
                <option value={5000}>5,000 m</option>
              </select>

              {selectedLocation && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={fetchInfrastructure}
                  disabled={loading}
                >
                  <RefreshCw size={15} /> Refresh
                </Button>
              )}
            </div>
          </div>

          {quickResults.length > 0 && (
            <div className="list-stack" style={{ marginTop: 14 }}>
              {quickResults.map((item, idx) => (
                <button
                  key={item.location_id || idx}
                  type="button"
                  onClick={() => pickLocation(item)}
                  className="list-row"
                  style={{ width: '100%', textAlign: 'left' }}
                >
                  <div className="list-row-main">
                    <div className="list-row-icon">
                      <MapPin size={16} />
                    </div>
                    <div className="list-row-text">
                      <h4>{item.name}</h4>
                      <p>{item.full_address}</p>
                    </div>
                  </div>
                  <Badge variant="emerald">Select</Badge>
                </button>
              ))}
            </div>
          )}

          <div className="chip-row" style={{ marginTop: 16 }}>
            <button
              type="button"
              className={`filter-chip ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {formatCategoryLabel(cat)}
              </button>
            ))}
          </div>
        </CardBody>
      </Card>

      {!selectedLocation ? (
        <Card>
          <CardBody>
            <EmptyState
              icon={Compass}
              title="No location selected for infrastructure discovery"
              description="Use the quick search above or pick a site in Map Planner to inspect nearby commercial, road, and public infrastructure."
              action={
                <Link to="/map-planner" className="btn btn-primary btn-md">
                  <MapPin size={16} /> Open Map Planner
                </Link>
              }
            />
          </CardBody>
        </Card>
      ) : (
        <>
          {error && <Banner variant="error">{error}</Banner>}

          <div className="split-workspace">
            <div className="list-stack" style={{ gap: 16 }}>
              <Card>
                <CardHeader
                  title="Road & Traffic Telemetry"
                  subtitle="TomTom road segment nearest to selected coordinates."
                  action={<Route size={18} color="var(--color-forest-800)" />}
                />
                <CardBody>
                  {!trafficData || trafficData.status !== 'success' ? (
                    <p style={{ fontSize: 13, color: 'var(--color-ink-500)' }}>
                      {trafficData?.reason ||
                        'No live road segment data returned for this point.'}
                    </p>
                  ) : (
                    <div className="list-stack" style={{ gap: 10 }}>
                      <div className="list-row">
                        <span style={{ color: 'var(--color-ink-500)' }}>
                          Road Class
                        </span>
                        <Badge variant="forest">
                          {trafficData.road_class}
                        </Badge>
                      </div>
                      <div className="list-row">
                        <span style={{ color: 'var(--color-ink-500)' }}>
                          Nearest Road Segment
                        </span>
                        <strong className="tabular">
                          {trafficData.nearest_coordinate_metres ?? '—'} m
                        </strong>
                      </div>
                      <div className="list-row">
                        <span style={{ color: 'var(--color-ink-500)' }}>
                          Current / Free-Flow Speed
                        </span>
                        <strong className="tabular">
                          {trafficData.current_speed_kmh ?? '—'} /{' '}
                          {trafficData.free_flow_speed_kmh ?? '—'} km/h
                        </strong>
                      </div>
                      <div className="list-row">
                        <span style={{ color: 'var(--color-ink-500)' }}>
                          Road Closure
                        </span>
                        <Badge
                          variant={
                            trafficData.road_closure ? 'danger' : 'emerald'
                          }
                        >
                          {trafficData.road_closure ? 'Closed' : 'Open'}
                        </Badge>
                      </div>
                    </div>
                  )}
                </CardBody>
              </Card>

              <Card>
                <CardHeader
                  title={
                    selectedCategory === 'all'
                      ? 'Category Breakdown'
                      : formatCategoryLabel(selectedCategory)
                  }
                  subtitle={
                    summaryData
                      ? `${summaryData.total_unique_places} unique places (${summaryData.response_time_seconds}s)`
                      : categoryMeta
                        ? `${categoryMeta.total_places} places found`
                        : 'Nearby infrastructure overview'
                  }
                  action={<Gauge size={18} color="var(--color-emerald-600)" />}
                />
                <CardBody>
                  {loading ? (
                    <LoadingState
                      title="Loading infrastructure..."
                      description="Querying Geoapify infrastructure categories."
                    />
                  ) : selectedCategory === 'all' && summaryData ? (
                    <div className="list-stack scroll-list">
                      {Object.entries(summaryData.category_summary || {}).map(
                        ([key, info]) => (
                          <button
                            key={key}
                            type="button"
                            className="list-row"
                            style={{ width: '100%', textAlign: 'left' }}
                            onClick={() => setSelectedCategory(key)}
                          >
                            <div className="list-row-main">
                              <div className="list-row-icon">
                                <Building2 size={16} />
                              </div>
                              <div className="list-row-text">
                                <h4>{formatCategoryLabel(key)}</h4>
                                <p>
                                  {info.nearest_place
                                    ? `${info.nearest_place} (${Math.round(info.nearest_distance_metres || 0)} m)`
                                    : info.status === 'success'
                                      ? 'No places within radius'
                                      : 'Provider unavailable'}
                                </p>
                              </div>
                            </div>
                            <Badge
                              variant={
                                (info.count || 0) > 0 ? 'emerald' : 'neutral'
                              }
                            >
                              {info.count ?? 0}
                            </Badge>
                          </button>
                        )
                      )}
                    </div>
                  ) : categoryMeta?.nearest_place ? (
                    <div className="list-stack">
                      <div className="list-row selected">
                        <div className="list-row-main">
                          <div className="list-row-icon">
                            <MapPin size={16} />
                          </div>
                          <div className="list-row-text">
                            <h4>
                              Nearest: {categoryMeta.nearest_place.name || 'POI'}
                            </h4>
                            <p>{categoryMeta.nearest_place.address}</p>
                          </div>
                        </div>
                        <Badge variant="emerald">
                          {Math.round(
                            categoryMeta.nearest_place.distance_metres || 0
                          )}{' '}
                          m
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      icon={Building2}
                      title="No records in this category"
                      description="Try increasing the search radius or switching categories."
                    />
                  )}
                </CardBody>
              </Card>
            </div>

            <div className="list-stack" style={{ gap: 18 }}>
              <Card>
                <Suspense
                  fallback={
                    <div style={{ height: 440, display: 'grid', placeItems: 'center' }}>
                      <LoadingState title="Loading interactive map..." description="Initializing map canvas." />
                    </div>
                  }
                >
                  <InteractiveMap
                    selectedLocation={selectedLocation}
                    infrastructure={places}
                    radiusMeters={
                      selectedCategory === 'all'
                        ? Math.min(radiusMeters, 5000)
                        : radiusMeters
                    }
                    height={440}
                  />
                </Suspense>
                <div className="map-legend-bar">
                  <div className="legend-items">
                    <span className="legend-item">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: '#0f3d2e' }}
                      />
                      Target Site ({selectedLocation.name})
                    </span>
                    <span className="legend-item">
                      <span
                        className="legend-dot"
                        style={{ backgroundColor: '#d97706' }}
                      />
                      Filtered Facilities ({places.length})
                    </span>
                  </div>
                  <span style={{ color: 'var(--color-ink-500)' }}>
                    Radius: {radiusMeters} m
                  </span>
                </div>
              </Card>

              <Card>
                <CardHeader
                  title="Discovered Facilities"
                  subtitle={`Showing ${places.length} nearby places`}
                />
                <CardBody>
                  {loading ? (
                    <LoadingState
                      title="Loading facility directory..."
                      description="Retrieving place details."
                    />
                  ) : places.length === 0 ? (
                    <EmptyState
                      icon={Building2}
                      title="No facilities found"
                      description="Adjust the category filter or expand your radius."
                    />
                  ) : (
                    <div className="grid-2">
                      {places.slice(0, 24).map((place) => (
                        <div key={place.place_id} className="list-row">
                          <div className="list-row-main">
                            <div className="list-row-icon">
                              <Building2 size={16} />
                            </div>
                            <div className="list-row-text">
                              <h4>{place.name || 'Unnamed Facility'}</h4>
                              <p>{place.address || place.city || 'Nearby POI'}</p>
                            </div>
                          </div>
                          {place.distance_metres !== null &&
                            place.distance_metres !== undefined && (
                              <Badge variant="neutral" className="tabular">
                                {Math.round(place.distance_metres)} m
                              </Badge>
                            )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  )
}

export default InfrastructurePage
