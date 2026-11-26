import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  GitCompareArrows,
  Search,
  MapPin,
  Plus,
  Trash2,
  Award,
  Bookmark,
  Play,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { ScoreRing } from '../components/ui/ScoreRing'
import { Banner, EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { usePlanner } from '../context/usePlanner'
import { compareSites } from '../services/planningService'
import { searchLocations } from '../services/locationService'

function CompareLocationsPage() {
  const {
    compareQueue,
    addToCompareQueue,
    removeFromCompareQueue,
    clearCompareQueue,
    shortlist,
    recordActivity,
  } = usePlanner()

  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)

  const [comparison, setComparison] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(event) {
    event.preventDefault()
    if (query.trim().length < 2) return
    setSearchLoading(true)
    try {
      const res = await searchLocations({ query, limit: 5 })
      setSearchResults(res?.locations || [])
    } catch {
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  function handleAddCandidate(site) {
    addToCompareQueue(site)
    setSearchResults([])
    setQuery('')
    setError('')
  }

  async function handleRunComparison() {
    if (compareQueue.length < 2) {
      setError('Select at least 2 candidate locations to compare.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await compareSites(compareQueue)
      setComparison(res)
      recordActivity({
        type: 'compare',
        title: `Compared ${compareQueue.length} sites (Top: ${res.recommended_site?.name || 'N/A'})`,
      })
    } catch (err) {
      setError(err.message || 'Location comparison failed.')
      setComparison(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout
      title="Compare Locations"
      subtitle="Evaluate 2 to 4 candidate sites side by side across suitability score, coverage gap, commercial POIs, and road proximity."
    >
      <div className="grid-2">
        <Card>
          <CardHeader
            title="Add Candidate Sites"
            subtitle="Search locations or pick from your saved shortlist (max 4)."
          />
          <CardBody>
            <form
              onSubmit={handleSearch}
              style={{ display: 'flex', gap: 10 }}
            >
              <div className="input-wrap" style={{ flex: 1 }}>
                <Search size={16} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search a city or address to add..."
                  aria-label="Search location to add to comparison"
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                disabled={searchLoading || compareQueue.length >= 4}
              >
                {searchLoading ? 'Searching...' : 'Find'}
              </Button>
            </form>

            {searchResults.length > 0 && (
              <div className="list-stack" style={{ marginTop: 12 }}>
                {searchResults.map((item, idx) => (
                  <div key={item.location_id || idx} className="list-row">
                    <div className="list-row-main">
                      <div className="list-row-icon">
                        <MapPin size={15} />
                      </div>
                      <div className="list-row-text">
                        <h4>{item.name}</h4>
                        <p>{item.full_address}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="emerald"
                      disabled={compareQueue.length >= 4}
                      onClick={() =>
                        handleAddCandidate({
                          name: item.name || item.full_address,
                          latitude: item.latitude,
                          longitude: item.longitude,
                        })
                      }
                    >
                      <Plus size={14} /> Add
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {shortlist.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--color-ink-500)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: 8,
                  }}
                >
                  Quick Add from Shortlist
                </p>
                <div className="chip-row">
                  {shortlist.map((site) => {
                    const alreadyAdded = compareQueue.some(
                      (q) =>
                        Math.abs(q.latitude - site.latitude) < 0.0001 &&
                        Math.abs(q.longitude - site.longitude) < 0.0001
                    )
                    return (
                      <button
                        key={site.id}
                        type="button"
                        className={`filter-chip ${alreadyAdded ? 'active' : ''}`}
                        disabled={alreadyAdded || compareQueue.length >= 4}
                        onClick={() => handleAddCandidate(site)}
                      >
                        <Bookmark size={12} />
                        {site.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title={`Comparison Queue (${compareQueue.length} / 4)`}
            subtitle="Choose between 2 and 4 sites, then run comparison."
            action={
              compareQueue.length > 0 && (
                <Button variant="ghost" size="sm" onClick={clearCompareQueue}>
                  Clear all
                </Button>
              )
            }
          />
          <CardBody>
            {compareQueue.length === 0 ? (
              <EmptyState
                icon={GitCompareArrows}
                title="No sites queued yet"
                description="Add at least 2 candidate locations from search, your shortlist, or Map Planner."
              />
            ) : (
              <div className="list-stack">
                {compareQueue.map((site, index) => (
                  <div
                    key={`${site.latitude}-${site.longitude}-${index}`}
                    className="list-row"
                  >
                    <div className="list-row-main">
                      <div className="list-row-icon">
                        <MapPin size={15} />
                      </div>
                      <div className="list-row-text">
                        <h4>{site.name}</h4>
                        <p className="mono">
                          {Number(site.latitude).toFixed(4)},{' '}
                          {Number(site.longitude).toFixed(4)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCompareQueue(index)}
                      aria-label={`Remove ${site.name}`}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                ))}

                <div style={{ marginTop: 6, display: 'flex', gap: 10 }}>
                  <Button
                    variant="primary"
                    size="md"
                    disabled={compareQueue.length < 2 || loading}
                    onClick={handleRunComparison}
                    style={{ flex: 1 }}
                  >
                    <Play size={15} />
                    {loading
                      ? 'Comparing sites...'
                      : `Compare ${compareQueue.length} Locations`}
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {error && <Banner variant="error">{error}</Banner>}

      {loading && (
        <Card>
          <CardBody>
            <LoadingState
              title="Running multi-site comparison..."
              description="Analyzing each candidate site sequentially across EV stations, infrastructure, and traffic."
            />
          </CardBody>
        </Card>
      )}

      {!loading && comparison && (
        <>
          {comparison.recommended_site ? (
            <Banner variant="success">
              <div>
                <strong>
                  Recommended Site: {comparison.recommended_site.name}
                </strong>{' '}
                — Score{' '}
                <span className="tabular">{comparison.recommended_score}</span>{' '}
                ({comparison.recommendation_scope})
              </div>
            </Banner>
          ) : (
            <Banner variant="warning">
              Comparison completed with insufficient provider data to rank a
              recommended site.
            </Banner>
          )}

          <div className="grid-2">
            {(comparison.sites || []).map((result, idx) => {
              const isWinner =
                comparison.recommended_site &&
                result.site?.name === comparison.recommended_site.name &&
                result.score === comparison.recommended_score
              return (
                <Card
                  key={`${result.site?.name}-${idx}`}
                  className={isWinner ? 'card-interactive' : ''}
                >
                  <CardHeader
                    title={result.site?.name || `Site #${idx + 1}`}
                    subtitle={`${Number(result.site?.latitude).toFixed(4)}, ${Number(result.site?.longitude).toFixed(4)}`}
                    action={
                      <div style={{ display: 'flex', gap: 6 }}>
                        {isWinner && (
                          <Badge variant="emerald">
                            <Award size={12} /> Top Ranked
                          </Badge>
                        )}
                        <Badge variant="neutral">{result.suitability}</Badge>
                      </div>
                    }
                  />
                  <CardBody>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 22,
                        flexWrap: 'wrap',
                      }}
                    >
                      <ScoreRing
                        score={result.score}
                        size={96}
                        strokeWidth={8}
                        caption="Score"
                      />

                      <div
                        className="list-stack"
                        style={{ flex: 1, minWidth: 200, gap: 8 }}
                      >
                        <div className="list-row">
                          <span>Coverage Gap</span>
                          <strong className="tabular">
                            {result.factors?.coverage_gap?.toFixed(1) ?? 'N/A'}
                          </strong>
                        </div>
                        <div className="list-row">
                          <span>Commercial POIs</span>
                          <strong className="tabular">
                            {result.factors?.commercial_facilities?.toFixed(
                              1
                            ) ?? 'N/A'}{' '}
                            ({result.commercial_facility_count ?? 0})
                          </strong>
                        </div>
                        <div className="list-row">
                          <span>Road Proximity</span>
                          <strong className="tabular">
                            {result.factors?.road_proximity?.toFixed(1) ??
                              'N/A'}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              )
            })}
          </div>

          <Card>
            <CardHeader
              title="Side-by-Side Comparison Matrix"
              subtitle={`Evaluated ${comparison.total_sites} sites (${comparison.successfully_scored_sites} fully scored)`}
            />
            <CardBody>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Site</th>
                      <th>Overall Score</th>
                      <th>Suitability</th>
                      <th>Nearest Charger</th>
                      <th>Stations (10 km)</th>
                      <th>Commercial POIs</th>
                      <th>Road Class</th>
                      <th>Road Dist.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(comparison.sites || []).map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          <strong>{item.site?.name}</strong>
                        </td>
                        <td className="tabular">
                          <strong>{item.score ?? 'Partial'}</strong>
                        </td>
                        <td>
                          <Badge variant="neutral">{item.suitability}</Badge>
                        </td>
                        <td className="tabular">
                          {item.nearest_charger_km !== null &&
                          item.nearest_charger_km !== undefined
                            ? `${Number(item.nearest_charger_km).toFixed(2)} km`
                            : 'None'}
                        </td>
                        <td className="tabular">
                          {item.stations_found ?? '—'}
                        </td>
                        <td className="tabular">
                          {item.commercial_facility_count ?? '—'}
                        </td>
                        <td>{item.traffic?.road_class || '—'}</td>
                        <td className="tabular">
                          {item.traffic?.nearest_coordinate_metres !==
                            undefined &&
                          item.traffic?.nearest_coordinate_metres !== null
                            ? `${item.traffic.nearest_coordinate_metres} m`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardBody>
          </Card>
        </>
      )}

      {!loading && !comparison && compareQueue.length >= 2 && (
        <Card>
          <CardBody>
            <EmptyState
              icon={GitCompareArrows}
              title="Ready to compare"
              description="Click 'Compare Locations' above to run live suitability analysis across all queued sites."
              action={
                <Link to="/map-planner" className="btn btn-secondary btn-sm">
                  Explore Map Planner
                </Link>
              }
            />
          </CardBody>
        </Card>
      )}
    </AppLayout>
  )
}

export default CompareLocationsPage
