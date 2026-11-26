import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  MapPin,
  Search,
  Zap,
  Building2,
  Route,
  Bookmark,
  GitCompareArrows,
  Check,
  Info,
  RefreshCw,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { ScoreRing } from '../components/ui/ScoreRing'
import { Banner, EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { usePlanner } from '../context/usePlanner'
import { analyzeSite } from '../services/planningService'
import { searchLocations } from '../services/locationService'

function getSuitabilityVariant(suitability) {
  switch (suitability) {
    case 'High':
      return 'emerald'
    case 'Moderate':
      return 'info'
    case 'Low':
      return 'amber'
    case 'Very Low':
      return 'danger'
    default:
      return 'neutral'
  }
}

function getBarClass(val) {
  if (val === null || val === undefined) return ''
  if (val < 40) return 'danger'
  if (val < 65) return 'amber'
  return ''
}

function SiteAnalysisPage() {
  const {
    selectedLocation,
    setSelectedLocation,
    recordActivity,
    shortlist,
    addShortlistSite,
    compareQueue,
    addToCompareQueue,
  } = usePlanner()

  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  const [quickQuery, setQuickQuery] = useState('')
  const [quickResults, setQuickResults] = useState([])
  const [quickLoading, setQuickLoading] = useState(false)

  const runAnalysis = useCallback(
    async (site) => {
      if (!site) return
      setLoading(true)
      setError('')
      setSaveMessage('')
      try {
        const result = await analyzeSite({
          name: site.name,
          latitude: site.latitude,
          longitude: site.longitude,
        })
        setAnalysis(result)
        recordActivity({
          type: 'site_analysis',
          title: `Analyzed "${site.name}" (Score: ${result.score ?? 'Partial'})`,
          coordinates: `${Number(site.latitude).toFixed(4)}, ${Number(site.longitude).toFixed(4)}`,
        })
      } catch (err) {
        setError(err.message || 'Suitability analysis failed.')
        setAnalysis(null)
      } finally {
        setLoading(false)
      }
    },
    [recordActivity]
  )

  useEffect(() => {
    if (!selectedLocation) return undefined
    const timer = setTimeout(() => {
      runAnalysis(selectedLocation)
    }, 0)
    return () => clearTimeout(timer)
  }, [selectedLocation, runAnalysis])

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

  function handlePickLocation(loc) {
    setSelectedLocation({
      name: loc.name || loc.full_address || 'Candidate Site',
      full_address: loc.full_address || '',
      latitude: Number(loc.latitude),
      longitude: Number(loc.longitude),
    })
    setQuickResults([])
  }

  async function handleSaveToShortlist() {
    if (!selectedLocation) return
    try {
      await addShortlistSite({
        name: selectedLocation.name,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      })
      setSaveMessage('Site added to your shortlist.')
    } catch (err) {
      setError(err.message || 'Unable to save site.')
    }
  }

  const isShortlisted =
    selectedLocation &&
    shortlist.some(
      (item) =>
        Math.abs(item.latitude - selectedLocation.latitude) < 0.0002 &&
        Math.abs(item.longitude - selectedLocation.longitude) < 0.0002
    )

  const isQueued =
    selectedLocation &&
    compareQueue.some(
      (item) =>
        Math.abs(item.latitude - selectedLocation.latitude) < 0.0001 &&
        Math.abs(item.longitude - selectedLocation.longitude) < 0.0001
    )

  return (
    <AppLayout
      title="Site Suitability Analysis"
      subtitle="Evaluate charging coverage gaps, commercial facility density, and road proximity."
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
                  placeholder="Search a location to analyze..."
                  aria-label="Search location for site analysis"
                />
              </div>
              <Button type="submit" variant="secondary" disabled={quickLoading}>
                {quickLoading ? 'Finding...' : 'Find'}
              </Button>
            </form>

            {selectedLocation && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => runAnalysis(selectedLocation)}
                  disabled={loading}
                >
                  <RefreshCw size={15} /> Re-analyze
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSaveToShortlist}
                  disabled={isShortlisted}
                >
                  {isShortlisted ? (
                    <>
                      <Check size={15} /> Shortlisted
                    </>
                  ) : (
                    <>
                      <Bookmark size={15} /> Save Shortlist
                    </>
                  )}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => addToCompareQueue(selectedLocation)}
                  disabled={isQueued || compareQueue.length >= 4}
                >
                  <GitCompareArrows size={15} />
                  {isQueued ? 'Queued for Compare' : 'Add to Compare'}
                </Button>
              </div>
            )}
          </div>

          {quickResults.length > 0 && (
            <div className="list-stack" style={{ marginTop: 14 }}>
              {quickResults.map((item, idx) => (
                <button
                  key={item.location_id || idx}
                  type="button"
                  onClick={() => handlePickLocation(item)}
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
                  <Badge variant="emerald">Analyze</Badge>
                </button>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {saveMessage && <Banner variant="success">{saveMessage}</Banner>}
      {error && <Banner variant="error">{error}</Banner>}

      {!selectedLocation ? (
        <Card>
          <CardBody>
            <EmptyState
              icon={BarChart3}
              title="Select a site to run suitability analysis"
              description="Search for a location above or select a site in Map Planner to compute suitability scores."
              action={
                <Link to="/map-planner" className="btn btn-primary btn-md">
                  <MapPin size={16} /> Open Map Planner
                </Link>
              }
            />
          </CardBody>
        </Card>
      ) : loading ? (
        <Card>
          <CardBody>
            <LoadingState
              title={`Analyzing "${selectedLocation.name}"...`}
              description="Querying nearby EV stations, Geoapify commercial POIs, and TomTom traffic telemetry."
            />
          </CardBody>
        </Card>
      ) : analysis ? (
        <>
          {analysis.status === 'partial' && (
            <Banner variant="warning">
              Partial analysis: Some provider factors could not be scored (
              {analysis.missing_factors?.join(', ').replaceAll('_', ' ')}).
            </Banner>
          )}

          <div className="grid-2">
            <Card>
              <CardHeader
                title={analysis.site?.name || selectedLocation.name}
                subtitle={
                  selectedLocation.full_address ||
                  `${Number(selectedLocation.latitude).toFixed(5)}, ${Number(selectedLocation.longitude).toFixed(5)}`
                }
                action={
                  <Badge variant={getSuitabilityVariant(analysis.suitability)}>
                    {analysis.suitability}
                  </Badge>
                }
              />
              <CardBody>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 28,
                    flexWrap: 'wrap',
                  }}
                >
                  <ScoreRing
                    score={analysis.score}
                    size={132}
                    strokeWidth={11}
                    caption="Overall Score"
                  />

                  <div className="list-stack" style={{ flex: 1, minWidth: 220 }}>
                    <div className="weight-row">
                      <div className="weight-row-top">
                        <span style={{ fontWeight: 600 }}>
                          Coverage Gap ({Math.round((analysis.weights?.coverage_gap ?? 0.4) * 100)}%)
                        </span>
                        <strong className="tabular">
                          {analysis.factors?.coverage_gap !== null &&
                          analysis.factors?.coverage_gap !== undefined
                            ? `${analysis.factors.coverage_gap.toFixed(1)} / 100`
                            : 'Unavailable'}
                        </strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${getBarClass(analysis.factors?.coverage_gap)}`}
                          style={{
                            width: `${analysis.factors?.coverage_gap ?? 0}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="weight-row">
                      <div className="weight-row-top">
                        <span style={{ fontWeight: 600 }}>
                          Commercial Facilities ({Math.round((analysis.weights?.commercial_facilities ?? 0.35) * 100)}%)
                        </span>
                        <strong className="tabular">
                          {analysis.factors?.commercial_facilities !== null &&
                          analysis.factors?.commercial_facilities !== undefined
                            ? `${analysis.factors.commercial_facilities.toFixed(1)} / 100`
                            : 'Unavailable'}
                        </strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${getBarClass(analysis.factors?.commercial_facilities)}`}
                          style={{
                            width: `${analysis.factors?.commercial_facilities ?? 0}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="weight-row">
                      <div className="weight-row-top">
                        <span style={{ fontWeight: 600 }}>
                          Road Proximity ({Math.round((analysis.weights?.road_proximity ?? 0.25) * 100)}%)
                        </span>
                        <strong className="tabular">
                          {analysis.factors?.road_proximity !== null &&
                          analysis.factors?.road_proximity !== undefined
                            ? `${analysis.factors.road_proximity.toFixed(1)} / 100`
                            : 'Unavailable'}
                        </strong>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${getBarClass(analysis.factors?.road_proximity)}`}
                          style={{
                            width: `${analysis.factors?.road_proximity ?? 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Analysis Explanations"
                subtitle="Key findings derived from live geospatial providers."
                action={<Info size={18} color="var(--color-ink-400)" />}
              />
              <CardBody>
                <div className="list-stack">
                  {(analysis.reasons || []).map((reason, idx) => (
                    <div key={idx} className="list-row">
                      <div className="list-row-main">
                        <div className="list-row-icon">
                          <Check size={16} />
                        </div>
                        <p style={{ fontSize: 13.5, color: 'var(--color-ink-900)' }}>
                          {reason}
                        </p>
                      </div>
                    </div>
                  ))}

                  {analysis.method && (
                    <p
                      style={{
                        marginTop: 8,
                        fontSize: 12,
                        color: 'var(--color-ink-500)',
                        lineHeight: 1.6,
                      }}
                    >
                      {analysis.method}
                    </p>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="grid-3">
            <Card>
              <CardHeader
                title="Coverage Gap Details"
                subtitle={`Search radius: ${analysis.station_search_radius_km} km`}
                action={<Zap size={18} color="var(--color-emerald-600)" />}
              />
              <CardBody>
                <div className="list-stack" style={{ gap: 10 }}>
                  <div className="list-row">
                    <span>Stations Found</span>
                    <strong className="tabular">
                      {analysis.stations_found ?? '—'}
                    </strong>
                  </div>
                  <div className="list-row">
                    <span>Nearest Charger</span>
                    <strong className="tabular">
                      {analysis.nearest_charger_km !== null &&
                      analysis.nearest_charger_km !== undefined
                        ? `${Number(analysis.nearest_charger_km).toFixed(2)} km`
                        : 'None in radius'}
                    </strong>
                  </div>
                  <div className="list-row">
                    <span>Coverage Status</span>
                    <Badge variant="neutral">
                      {analysis.coverage_status?.replaceAll('_', ' ')}
                    </Badge>
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Road Proximity Telemetry"
                subtitle="TomTom road segment analysis"
                action={<Route size={18} color="var(--color-forest-800)" />}
              />
              <CardBody>
                {analysis.traffic?.status === 'success' ? (
                  <div className="list-stack" style={{ gap: 10 }}>
                    <div className="list-row">
                      <span>Road Class</span>
                      <Badge variant="forest">
                        {analysis.traffic.road_class}
                      </Badge>
                    </div>
                    <div className="list-row">
                      <span>Distance to Road</span>
                      <strong className="tabular">
                        {analysis.traffic.nearest_coordinate_metres ?? '—'} m
                      </strong>
                    </div>
                    <div className="list-row">
                      <span>Traffic Speed</span>
                      <strong className="tabular">
                        {analysis.traffic.current_speed_kmh ?? '—'} km/h
                      </strong>
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: 13, color: 'var(--color-ink-500)' }}>
                    {analysis.traffic?.reason || 'Road telemetry unavailable.'}
                  </p>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Commercial Facility Breakdown"
                subtitle={`${analysis.commercial_facility_count ?? 0} confirmed commercial POIs`}
                action={<Building2 size={18} color="var(--color-emerald-600)" />}
              />
              <CardBody>
                <div className="list-stack scroll-list" style={{ maxHeight: 220 }}>
                  {Object.entries(analysis.infrastructure || {}).map(
                    ([cat, info]) => (
                      <div key={cat} className="list-row">
                        <span style={{ textTransform: 'capitalize' }}>
                          {cat.replaceAll('_', ' ')}
                        </span>
                        <Badge
                          variant={
                            (info?.count || 0) > 0 ? 'emerald' : 'neutral'
                          }
                        >
                          {info?.count ?? 0}
                        </Badge>
                      </div>
                    )
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </>
      ) : null}
    </AppLayout>
  )
}

export default SiteAnalysisPage
