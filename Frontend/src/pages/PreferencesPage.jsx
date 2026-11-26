import { useState } from 'react'
import { SlidersHorizontal, Save, RotateCcw, Zap } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Banner, LoadingState } from '../components/ui/StateFeedback'
import { usePlanner } from '../context/usePlanner'

const DEFAULT_PREFERENCES = {
  charger_type: 'Any',
  coverage_gap: 40,
  commercial_facilities: 35,
  road_proximity: 25,
}

const CHARGER_OPTIONS = [
  {
    value: 'Any',
    label: 'Any Charger Type',
    description: 'Include both AC Level 2 and DC fast charging stations.',
  },
  {
    value: 'Fast',
    label: 'DC Fast Charging',
    description: 'Prioritize high-power corridor and rapid turnaround hubs.',
  },
  {
    value: 'Standard',
    label: 'Standard / AC Level 2',
    description: 'Prioritize destination, workplace, and overnight parking.',
  },
]

function normalizePreferences(prefs) {
  if (!prefs) return DEFAULT_PREFERENCES
  return {
    charger_type: prefs.charger_type || 'Any',
    coverage_gap: Number(prefs.coverage_gap ?? 40),
    commercial_facilities: Number(prefs.commercial_facilities ?? 35),
    road_proximity: Number(prefs.road_proximity ?? 25),
  }
}

function PreferencesPage() {
  const {
    preferences,
    preferencesLoading,
    preferencesError,
    savePreferences,
  } = usePlanner()

  const [draft, setDraft] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const form = draft ?? normalizePreferences(preferences)

  const totalWeight =
    Number(form.coverage_gap || 0) +
    Number(form.commercial_facilities || 0) +
    Number(form.road_proximity || 0)

  const isWeightValid = Math.abs(totalWeight - 100) <= 0.001

  function updateField(field, value) {
    setDraft((prev) => ({
      ...(prev ?? normalizePreferences(preferences)),
      [field]: value,
    }))
    setError('')
    setSuccess('')
  }

  function updateWeight(field, rawValue) {
    const val = Math.max(0, Math.min(100, Number(rawValue) || 0))
    updateField(field, val)
  }

  function handleResetDefaults() {
    setDraft(DEFAULT_PREFERENCES)
    setError('')
    setSuccess('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!isWeightValid) {
      setError('Preference weights must total exactly 100%.')
      return
    }

    setSaving(true)
    try {
      await savePreferences(form)
      setDraft(null)
      setSuccess('Planning preferences saved to your account.')
    } catch (err) {
      setError(err.message || 'Unable to save preferences.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppLayout
      title="User Preferences"
      subtitle="Configure your preferred charger class and planning factor weights."
    >
      {preferencesError && <Banner variant="error">{preferencesError}</Banner>}

      {preferencesLoading && !preferences ? (
        <Card>
          <CardBody>
            <LoadingState
              title="Loading preferences..."
              description="Retrieving your saved configuration."
            />
          </CardBody>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="grid-2">
          <Card>
            <CardHeader
              title="Preferred Charger Type"
              subtitle="Select your primary charging infrastructure deployment target."
              action={<Zap size={18} color="var(--color-emerald-600)" />}
            />
            <CardBody>
              <div className="list-stack">
                {CHARGER_OPTIONS.map((option) => {
                  const selected = form.charger_type === option.value
                  return (
                    <label
                      key={option.value}
                      className={`list-row ${selected ? 'selected' : ''}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="list-row-main">
                        <input
                          type="radio"
                          name="charger_type"
                          value={option.value}
                          checked={selected}
                          onChange={(e) =>
                            updateField('charger_type', e.target.value)
                          }
                          style={{ accentColor: 'var(--color-forest-900)' }}
                        />
                        <div className="list-row-text">
                          <h4>{option.label}</h4>
                          <p>{option.description}</p>
                        </div>
                      </div>
                      {selected && <Badge variant="emerald">Active</Badge>}
                    </label>
                  )
                })}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Planning Factor Weights"
              subtitle="Distribute 100% across the three site suitability criteria."
              action={
                <Badge variant={isWeightValid ? 'emerald' : 'danger'}>
                  Total: {totalWeight}%
                </Badge>
              }
            />
            <CardBody>
              <div className="list-stack" style={{ gap: 14 }}>
                <div className="weight-row">
                  <div className="weight-row-top">
                    <label htmlFor="pref-coverage" style={{ fontWeight: 600 }}>
                      Coverage Gap Preference
                    </label>
                    <strong className="tabular">{form.coverage_gap}%</strong>
                  </div>
                  <input
                    id="pref-coverage"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    className="weight-slider"
                    value={form.coverage_gap}
                    onChange={(e) => updateWeight('coverage_gap', e.target.value)}
                  />
                </div>

                <div className="weight-row">
                  <div className="weight-row-top">
                    <label htmlFor="pref-commercial" style={{ fontWeight: 600 }}>
                      Commercial Facilities Preference
                    </label>
                    <strong className="tabular">
                      {form.commercial_facilities}%
                    </strong>
                  </div>
                  <input
                    id="pref-commercial"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    className="weight-slider"
                    value={form.commercial_facilities}
                    onChange={(e) =>
                      updateWeight('commercial_facilities', e.target.value)
                    }
                  />
                </div>

                <div className="weight-row">
                  <div className="weight-row-top">
                    <label htmlFor="pref-road" style={{ fontWeight: 600 }}>
                      Road Proximity Preference
                    </label>
                    <strong className="tabular">{form.road_proximity}%</strong>
                  </div>
                  <input
                    id="pref-road"
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    className="weight-slider"
                    value={form.road_proximity}
                    onChange={(e) =>
                      updateWeight('road_proximity', e.target.value)
                    }
                  />
                </div>

                {!isWeightValid && (
                  <Banner variant="warning">
                    Weights currently total {totalWeight}%. Adjust sliders so
                    the sum equals 100% before saving.
                  </Banner>
                )}

                {error && <Banner variant="error">{error}</Banner>}
                {success && <Banner variant="success">{success}</Banner>}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                    marginTop: 4,
                  }}
                >
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleResetDefaults}
                  >
                    <RotateCcw size={15} /> Reset Defaults (40 / 35 / 25)
                  </Button>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={saving || !isWeightValid}
                  >
                    <Save size={15} />
                    {saving ? 'Saving...' : 'Save Preferences'}
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </form>
      )}

      <Card>
        <CardHeader
          title="About Preference Persistence"
          subtitle="How your saved configuration integrates with the backend."
          action={<SlidersHorizontal size={18} color="var(--color-ink-400)" />}
        />
        <CardBody>
          <p style={{ fontSize: 13.5, color: 'var(--color-ink-500)' }}>
            Preferences are stored in PostgreSQL via{' '}
            <span className="mono">PUT /api/v1/preferences</span> and restored
            whenever you sign in. The live suitability analysis endpoint
            currently computes scores using the platform baseline weights (40%
            coverage gap, 35% commercial facilities, 25% road proximity).
          </p>
        </CardBody>
      </Card>
    </AppLayout>
  )
}

export default PreferencesPage
