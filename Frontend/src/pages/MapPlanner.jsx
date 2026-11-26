import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Search,
  Zap,
  Building2,
  Bookmark,
  BarChart3,
  GitCompareArrows,
  X,
  Navigation,
  Check,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Banner, EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { usePlanner } from '../context/usePlanner'
import { reverseGeocode, searchLocations } from '../services/locationService'
import { getNearbyStations } from '../services/stationService'
import { getInfrastructureSummary } from '../services/infrastructureService'

const InteractiveMap = lazy(() => import('../components/map/InteractiveMap'))

function MapPlanner() {
  const {
    selectedLocation,
    setSelectedLocation,
    recordActivity,
    addShortlistSite,
    shortlist,
    addToCompareQueue,
    compareQueue,
  } = usePlanner()

  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const [radiusKm, setRadiusKm] = useState(10)
  const [stations, setStations] = useState([])
  const [stationMeta, setStationMeta] = useState(null)
  const [infraPlaces, setInfraPlaces] = useState([])
  const [infraSummary, setInfraSummary] = useState(null)

  const [discoveryLoading, setDiscoveryLoading] = useState(false)
  const [discoveryError, setDiscoveryError] = useState('')
  const [reverseLoading, setReverseLoading] = useState(false)

  const [saveState, setSaveState] = useState({ status: 'idle', message: '' })

  const loadSiteContext = useCallback(async (site, radius) => {
    if (!site) return
    setDiscoveryLoading(true)
    setDiscoveryError('')

    const [stationsResult, infraResult] = await Promise.allSettled([
      getNearbyStations({
        latitude: site.latitude,
        longitude: site.longitude,
        radiusKm: radius,
        maxResults: 100,
      }),
      getInfrastructureSummary({
        latitude: site.latitude,
        longitude: site.longitude,
        radius: 1000,
        pageSize: 60,
        maxPages: 1,
      }),
    ])

    const errors = []

    if (stationsResult.status === 'fulfilled') {
      setStations(stationsResult.value?.stations || [])
      setStationMeta({
        total: stationsResult.value?.total_stations ?? 0,
        limitReached: Boolean(stationsResult.value?.result_limit_reached),
      })
    } else {
      setStations([])
      setStationMeta(null)
      errors.push(
        stationsResult.reason?.message || 'Unable to load nearby EV stations.'
      )
    }

    if (infraResult.status === 'fulfilled') {
      setInfraPlaces(infraResult.value?.places || [])
      setInfraSummary(infraResult.value)
    } else {
      setInfraPlaces([])
      setInfraSummary(null)
      errors.push(
        infraResult.reason?.message || 'Unable to load nearby infrastructure.'
      )
    }

    if (errors.length > 0) {
      setDiscoveryError(errors.join(' '))
    }

    setDiscoveryLoading(false)
  }, [])

  useEffect(() => {
    if (!selectedLocation) {
      return undefined
    }
    const timer = setTimeout(() => {
      loadSiteContext(selectedLocation, radiusKm)
    }, 0)
    return () => clearTimeout(timer)
  }, [selectedLocation, radiusKm, loadSiteContext])

  async function handleSearch(event) {
    event.preventDefault()
    setSearchError('')

    if (query.trim().length < 2) {
      setSearchError('Enter at least 2 characters to search for a location.')
      return
    }

    setSearchLoading(true)
    setHasSearched(true)
    try {
      const data = await searchLocations({ query, limit: 6 })
      const locations = Array.isArray(data?.locations) ? data.locations : []
      setSearchResults(locations)
      recordActivity({
        type: 'search',
        title: `Searched locations for "${query.trim()}" (${locations.length} found)`,
      })
    } catch (err) {
      setSearchError(err.message || 'Location search failed.')
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  function handleSelectSearchResult(item) {
    const picked = {
      name: item.name || item.full_address || 'Selected Location',
      full_address: item.full_address || item.city || item.country || '',
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
      country: item.country || '',
      city: item.city || '',
    }
    setSelectedLocation(picked)
    setSaveState({ status: 'idle', message: '' })
    recordActivity({
      type: 'select_site',
      title: `Selected "${picked.name}" on Map Planner`,
      coordinates: `${picked.latitude.toFixed(4)}, ${picked.longitude.toFixed(4)}`,
    })
  }

  async function handleMapClick(coords) {
    setSaveState({ status: 'idle', message: '' })
    setReverseLoading(true)
    try {
      const data = await reverseGeocode(coords)
      const best = data?.best_match
      const picked = {
        name:
          best?.name ||
          best?.full_address ||
          `Pinned Site (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`,
        full_address: best?.full_address || '',
        latitude: coords.latitude,
        longitude: coords.longitude,
        country: best?.country || '',
        city: best?.city || '',
      }
      setSelectedLocation(picked)
      recordActivity({
        type: 'map_pin',
        title: `Pinned "${picked.name}" on map`,
        coordinates: `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`,
      })
    } catch {
      setSelectedLocation({
        name: `Pinned Site (${coords.latitude.toFixed(3)}, ${coords.longitude.toFixed(3)})`,
        full_address: 'Custom map coordinates',
        latitude: coords.latitude,
        longitude: coords.longitude,
      })
    } finally {
      setReverseLoading(false)
    }
  }

  function handleClearSelection() {
    setSelectedLocation(null)
    setStations([])
    setStationMeta(null)
    setInfraPlaces([])
    setInfraSummary(null)
    setDiscoveryError('')
    setSaveState({ status: 'idle', message: '' })
  }

  async function handleSaveShortlist() {
    if (!selectedLocation) return
    setSaveState({ status: 'saving', message: '' })
    try {
      await addShortlistSite({
        name: selectedLocation.name,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      })
      setSaveState({
        status: 'saved',
        message: 'Saved to your shortlist.',
      })
    } catch (err) {
      setSaveState({
        status: 'error',
        message: err.message || 'Could not save location.',
      })
    }
  }

  const isAlreadyShortlisted =
    selectedLocation &&
    shortlist.some(
      (item) =>
        Math.abs(item.latitude - selectedLocation.latitude) < 0.0002 &&
        Math.abs(item.longitude - selectedLocation.longitude) < 0.0002
    )

  const isInCompareQueue =
    selectedLocation &&
    compareQueue.some(
      (item) =>
        Math.abs(item.latitude - selectedLocation.latitude) < 0.0001 &&
        Math.abs(item.longitude - selectedLocation.longitude) < 0.0001
    )

  return (
    <AppLayout
      title="Map Planner"
      subtitle="Search locations worldwide or click the map to inspect nearby EV stations and infrastructure."
    >
      <div className="split-workspace">
        <div className="list-stack" style={{ gap: 16 }}>
          <Card>
            <CardHeader
              title="Search Location"
              subtitle="Enter a city, district, or street address."
            />
            <CardBody>
              <form
                onSubmit={handleSearch}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div className="input-wrap">
                  <Search size={17} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. Austin, Bengaluru, Munich..."
                    aria-label="Search location"
                  />
                  {query && (
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => {
                        setQuery('')
                        setSearchResults([])
                        setHasSearched(false)
                        setSearchError('')
                      }}
                      aria-label="Clear search query"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={searchLoading}
                    style={{ flex: 1 }}
                  >
                    <Search size={16} />
                    {searchLoading ? 'Searching...' : 'Search'}
                  </Button>

                  <select
                    aria-label="Station search radius"
                    className="select-control"
                    style={{ width: 112 }}
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(Number(e.target.value))}
                  >
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                    <option value={25}>25 km</option>
                  </select>
                </div>
              </form>

              {searchError && (
                <div style={{ marginTop: 12 }}>
                  <Banner variant="error">{searchError}</Banner>
                </div>
              )}

              <div style={{ marginTop: 16 }}>
                {searchLoading ? (
                  <LoadingState
                    title="Searching locations..."
                    description="Querying geocoding service."
                  />
                ) : searchResults.length > 0 ? (
                  <div className="list-stack scroll-list">
                    {searchResults.map((item, idx) => {
                      const isSelected =
                        selectedLocation &&
                        Math.abs(selectedLocation.latitude - item.latitude) <
                          0.0001 &&
                        Math.abs(selectedLocation.longitude - item.longitude) <
                          0.0001
                      return (
                        <button
                          key={item.location_id || idx}
                          type="button"
                          onClick={() => handleSelectSearchResult(item)}
                          className={`list-row ${isSelected ? 'selected' : ''}`}
                          style={{ width: '100%', textAlign: 'left' }}
                        >
                          <div className="list-row-main">
                            <div className="list-row-icon">
                              <Navigation size={16} />
                            </div>
                            <div className="list-row-text">
                              <h4>{item.name || 'Location'}</h4>
                              <p>
                                {item.full_address ||
                                  `${Number(item.latitude).toFixed(4)}, ${Number(item.longitude).toFixed(4)}`}
                              </p>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                ) : hasSearched && !searchError ? (
                  <EmptyState
                    icon={MapPin}
                    title="No matching locations"
                    description="Try a broader city, district, or landmark name."
                  />
                ) : (
                  <p
                    style={{
                      fontSize: 12.5,
                      color: 'var(--color-ink-500)',
                    }}
                  >
                    Tip: You can also click anywhere on the interactive map to
                    drop a candidate pin and reverse-geocode it.
                  </p>
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Selected Location"
              subtitle={
                reverseLoading
                  ? 'Resolving address...'
                  : 'Inspect coordinates and launch actions.'
              }
              action={
                selectedLocation && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearSelection}
                  >
                    <X size={14} /> Clear
                  </Button>
                )
              }
            />
            <CardBody>
              {!selectedLocation ? (
                <EmptyState
                  icon={MapPin}
                  title="No location selected"
                  description="Search above or click on the map to inspect a candidate EV station site."
                />
              ) : (
                <div className="list-stack" style={{ gap: 14 }}>
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 700 }}>
                      {selectedLocation.name}
                    </h4>
                    {selectedLocation.full_address && (
                      <p
                        style={{
                          fontSize: 12.5,
                          color: 'var(--color-ink-500)',
                          marginTop: 4,
                        }}
                      >
                        {selectedLocation.full_address}
                      </p>
                    )}
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                        marginTop: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Badge variant="neutral" className="mono">
                        Lat: {Number(selectedLocation.latitude).toFixed(5)}
                      </Badge>
                      <Badge variant="neutral" className="mono">
                        Lng: {Number(selectedLocation.longitude).toFixed(5)}
                      </Badge>
                    </div>
                  </div>

                  {saveState.status === 'saved' && (
                    <Banner variant="success">{saveState.message}</Banner>
                  )}
                  {saveState.status === 'error' && (
                    <Banner variant="error">{saveState.message}</Banner>
                  )}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 8,
                    }}
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleSaveShortlist}
                      disabled={
                        saveState.status === 'saving' || isAlreadyShortlisted
                      }
                    >
                      {isAlreadyShortlisted ? (
                        <>
                          <Check size={14} /> Shortlisted
                        </>
                      ) : (
                        <>
                          <Bookmark size={14} />{' '}
                          {saveState.status === 'saving'
                            ? 'Saving...'
                            : 'Save Site'}
                        </>
                      )}
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addToCompareQueue(selectedLocation)}
                      disabled={isInCompareQueue || compareQueue.length >= 4}
                    >
                      <GitCompareArrows size={14} />
                      {isInCompareQueue
                        ? 'In Compare'
                        : compareQueue.length >= 4
                          ? 'Queue Full'
                          : 'Add Compare'}
                    </Button>

                    <Link
                      to="/site-analysis"
                      className="btn btn-primary btn-sm"
                    >
                      <BarChart3 size={14} /> Analyze Site
                    </Link>

                    <Link
                      to="/infrastructure"
                      className="btn btn-emerald btn-sm"
                    >
                      <Building2 size={14} /> Infrastructure
                    </Link>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="list-stack" style={{ gap: 18 }}>
          <Card>
            <Suspense
              fallback={
                <div style={{ height: 500, display: 'grid', placeItems: 'center' }}>
                  <LoadingState title="Loading interactive map..." description="Initializing map canvas." />
                </div>
              }
            >
              <InteractiveMap
                selectedLocation={selectedLocation}
                stations={stations}
                infrastructure={infraPlaces}
                radiusMeters={selectedLocation ? radiusKm * 1000 : undefined}
                onMapClick={handleMapClick}
                height={500}
              />
            </Suspense>
            <div className="map-legend-bar">
              <div className="legend-items">
                <span className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ backgroundColor: '#0f3d2e' }}
                  />
                  Selected Candidate
                </span>
                <span className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ backgroundColor: '#059669' }}
                  />
                  EV Stations ({stations.length})
                </span>
                <span className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ backgroundColor: '#d97706' }}
                  />
                  Infrastructure POIs ({infraPlaces.length})
                </span>
              </div>
              <span style={{ color: 'var(--color-ink-500)' }}>
                Click anywhere on map to select coordinates
              </span>
            </div>
          </Card>

          {discoveryError && (
            <Banner variant="warning">{discoveryError}</Banner>
          )}

          <div className="grid-2">
            <Card>
              <CardHeader
                title="Nearby EV Charging Stations"
                subtitle={
                  stationMeta
                    ? `${stationMeta.total} stations within ${radiusKm} km`
                    : `Radius: ${radiusKm} km`
                }
                action={<Zap size={18} color="var(--color-emerald-600)" />}
              />
              <CardBody>
                {!selectedLocation ? (
                  <EmptyState
                    icon={Zap}
                    title="Select a location"
                    description="Nearby EV stations will load automatically once a location is chosen."
                  />
                ) : discoveryLoading ? (
                  <LoadingState
                    title="Finding EV stations..."
                    description="Checking nearby charging operators."
                  />
                ) : stations.length === 0 ? (
                  <EmptyState
                    icon={Zap}
                    title="No EV stations reported"
                    description={`No stations were returned within ${radiusKm} km — this may indicate a coverage gap.`}
                  />
                ) : (
                  <div className="list-stack scroll-list">
                    {stations.map((station) => (
                      <div key={station.station_id} className="list-row">
                        <div className="list-row-main">
                          <div className="list-row-icon">
                            <Zap size={16} />
                          </div>
                          <div className="list-row-text">
                            <h4>{station.station_name}</h4>
                            <p>
                              {station.operator}
                              {station.max_power_kw
                                ? ` · ${station.max_power_kw} kW`
                                : ''}
                              {station.connector_types?.length
                                ? ` · ${station.connector_types.slice(0, 2).join(', ')}`
                                : ''}
                            </p>
                          </div>
                        </div>
                        {station.distance_km !== null &&
                          station.distance_km !== undefined && (
                            <Badge variant="emerald" className="tabular">
                              {Number(station.distance_km).toFixed(2)} km
                            </Badge>
                          )}
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Nearby Infrastructure Summary"
                subtitle={
                  infraSummary
                    ? `${infraSummary.total_unique_places} places within 1 km`
                    : 'Commercial & public facilities (1 km)'
                }
                action={<Building2 size={18} color="var(--color-forest-800)" />}
              />
              <CardBody>
                {!selectedLocation ? (
                  <EmptyState
                    icon={Building2}
                    title="Select a location"
                    description="Nearby commercial and public facilities will display here."
                  />
                ) : discoveryLoading ? (
                  <LoadingState
                    title="Scanning infrastructure..."
                    description="Fetching nearby commercial and public places."
                  />
                ) : !infraSummary || infraPlaces.length === 0 ? (
                  <EmptyState
                    icon={Building2}
                    title="No infrastructure records found"
                    description="Try selecting a more urbanized area or opening Infrastructure Discovery."
                  />
                ) : (
                  <div className="list-stack scroll-list">
                    {Object.entries(infraSummary.category_summary || {})
                      .filter(([, info]) => (info?.count || 0) > 0)
                      .map(([cat, info]) => (
                        <div key={cat} className="list-row">
                          <div className="list-row-main">
                            <div className="list-row-icon">
                              <Building2 size={16} />
                            </div>
                            <div className="list-row-text">
                              <h4 style={{ textTransform: 'capitalize' }}>
                                {cat.replaceAll('_', ' ')}
                              </h4>
                              <p>
                                {info.nearest_place
                                  ? `Nearest: ${info.nearest_place}`
                                  : 'Nearby facilities'}
                              </p>
                            </div>
                          </div>
                          <Badge variant="forest" className="tabular">
                            {info.count}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

export default MapPlanner
