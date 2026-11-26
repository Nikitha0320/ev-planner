import { lazy, Suspense, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bookmark,
  MapPin,
  Trash2,
  BarChart3,
  Map,
  GitCompareArrows,
  Plus,
  RefreshCw,
} from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Banner, EmptyState, LoadingState } from '../components/ui/StateFeedback'
import { usePlanner } from '../context/usePlanner'

const InteractiveMap = lazy(() => import('../components/map/InteractiveMap'))

function SavedLocationsPage() {
  const navigate = useNavigate()
  const {
    shortlist,
    shortlistLoading,
    shortlistError,
    refreshShortlist,
    addShortlistSite,
    deleteShortlistSite,
    setSelectedLocation,
    addToCompareQueue,
    compareQueue,
  } = usePlanner()

  const [form, setForm] = useState({ name: '', latitude: '', longitude: '' })
  const [formError, setFormError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [focusedSite, setFocusedSite] = useState(null)

  const activeDetails = focusedSite || shortlist[0] || null

  async function handleAddSite(event) {
    event.preventDefault()
    setFormError('')
    setFeedback('')

    const lat = Number(form.latitude)
    const lng = Number(form.longitude)

    if (!form.name.trim()) {
      setFormError('Please enter a site name.')
      return
    }
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      setFormError('Latitude must be between -90 and 90.')
      return
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      setFormError('Longitude must be between -180 and 180.')
      return
    }

    setSubmitting(true)
    try {
      await addShortlistSite({
        name: form.name.trim(),
        latitude: lat,
        longitude: lng,
      })
      setForm({ name: '', latitude: '', longitude: '' })
      setFeedback('Location saved to your shortlist.')
    } catch (err) {
      setFormError(err.message || 'Unable to save location.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRemove(site) {
    setDeletingId(site.id)
    setFeedback('')
    try {
      await deleteShortlistSite(site.id, site.name)
      if (focusedSite?.id === site.id) {
        setFocusedSite(null)
      }
      setFeedback(`Removed "${site.name}" from shortlist.`)
    } catch (err) {
      setFormError(err.message || 'Unable to delete location.')
    } finally {
      setDeletingId(null)
    }
  }

  function handleInspectOnMap(site) {
    setSelectedLocation({
      name: site.name,
      latitude: site.latitude,
      longitude: site.longitude,
    })
    navigate('/map-planner')
  }

  function handleAnalyze(site) {
    setSelectedLocation({
      name: site.name,
      latitude: site.latitude,
      longitude: site.longitude,
    })
    navigate('/site-analysis')
  }

  return (
    <AppLayout
      title="Saved Locations"
      subtitle="Manage your shortlisted candidate EV charging sites stored in your account."
    >
      <div className="split-workspace">
        <div className="list-stack" style={{ gap: 16 }}>
          <Card>
            <CardHeader
              title="Add Site to Shortlist"
              subtitle="Save coordinates directly or from Map Planner."
            />
            <CardBody>
              <form
                onSubmit={handleAddSite}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div className="field-group">
                  <label className="field-label" htmlFor="site-name">
                    Site Name
                  </label>
                  <div className="input-wrap">
                    <Bookmark size={16} />
                    <input
                      id="site-name"
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. Midtown Retail Hub"
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="field-group">
                    <label className="field-label" htmlFor="site-lat">
                      Latitude
                    </label>
                    <div className="input-wrap">
                      <input
                        id="site-lat"
                        type="number"
                        step="any"
                        value={form.latitude}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            latitude: e.target.value,
                          }))
                        }
                        placeholder="17.3850"
                      />
                    </div>
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="site-lng">
                      Longitude
                    </label>
                    <div className="input-wrap">
                      <input
                        id="site-lng"
                        type="number"
                        step="any"
                        value={form.longitude}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            longitude: e.target.value,
                          }))
                        }
                        placeholder="78.4867"
                      />
                    </div>
                  </div>
                </div>

                {formError && <Banner variant="error">{formError}</Banner>}
                {feedback && <Banner variant="success">{feedback}</Banner>}

                <Button type="submit" variant="primary" disabled={submitting}>
                  <Plus size={16} />
                  {submitting ? 'Saving...' : 'Save Location'}
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title={`Shortlisted Sites (${shortlist.length})`}
              subtitle="Click any site to view details on the map."
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshShortlist}
                  disabled={shortlistLoading}
                  aria-label="Refresh shortlist"
                >
                  <RefreshCw size={15} />
                </Button>
              }
            />
            <CardBody>
              {shortlistError && (
                <Banner variant="error">{shortlistError}</Banner>
              )}

              {shortlistLoading ? (
                <LoadingState
                  title="Loading saved locations..."
                  description="Fetching shortlist from your account."
                />
              ) : shortlist.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="Your shortlist is empty"
                  description="Save candidate sites above or directly from Map Planner and Site Analysis."
                />
              ) : (
                <div className="list-stack scroll-list">
                  {shortlist.map((site) => {
                    const isFocused = activeDetails?.id === site.id
                    return (
                      <div
                        key={site.id}
                        className={`list-row ${isFocused ? 'selected' : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => setFocusedSite(site)}
                          className="list-row-main"
                          style={{
                            border: 0,
                            background: 'transparent',
                            padding: 0,
                            textAlign: 'left',
                            flex: 1,
                          }}
                        >
                          <div className="list-row-icon">
                            <MapPin size={16} />
                          </div>
                          <div className="list-row-text">
                            <h4>{site.name}</h4>
                            <p className="mono">
                              {Number(site.latitude).toFixed(4)},{' '}
                              {Number(site.longitude).toFixed(4)}
                            </p>
                          </div>
                        </button>

                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={deletingId === site.id}
                          onClick={() => handleRemove(site)}
                          aria-label={`Remove ${site.name}`}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="list-stack" style={{ gap: 18 }}>
          <Card>
            <CardHeader
              title={
                activeDetails
                  ? activeDetails.name
                  : 'Shortlist Location Preview'
              }
              subtitle={
                activeDetails
                  ? `Coordinates: ${Number(activeDetails.latitude).toFixed(5)}, ${Number(activeDetails.longitude).toFixed(5)}`
                  : 'Select a saved site to preview its location'
              }
              action={
                activeDetails && <Badge variant="emerald">Shortlisted</Badge>
              }
            />
            <CardBody>
              {!activeDetails ? (
                <EmptyState
                  icon={MapPin}
                  title="No location selected"
                  description="Add or select a saved location on the left to inspect its details."
                />
              ) : (
                <div className="list-stack" style={{ gap: 16 }}>
                  <Suspense
                    fallback={
                      <div style={{ height: 360, display: 'grid', placeItems: 'center' }}>
                        <LoadingState title="Loading map preview..." description="Initializing map canvas." />
                      </div>
                    }
                  >
                    <InteractiveMap
                      selectedLocation={{
                        name: activeDetails.name,
                        latitude: Number(activeDetails.latitude),
                        longitude: Number(activeDetails.longitude),
                      }}
                      height={360}
                    />
                  </Suspense>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    <Button
                      variant="primary"
                      onClick={() => handleAnalyze(activeDetails)}
                    >
                      <BarChart3 size={15} /> Run Suitability Analysis
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleInspectOnMap(activeDetails)}
                    >
                      <Map size={15} /> Open in Map Planner
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={compareQueue.length >= 4}
                      onClick={() =>
                        addToCompareQueue({
                          name: activeDetails.name,
                          latitude: activeDetails.latitude,
                          longitude: activeDetails.longitude,
                        })
                      }
                    >
                      <GitCompareArrows size={15} /> Add to Compare
                    </Button>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}

export default SavedLocationsPage
