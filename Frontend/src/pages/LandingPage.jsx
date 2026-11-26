import { Link } from 'react-router-dom'
import {
  Zap,
  MapPin,
  BarChart3,
  Building2,
  GitCompareArrows,
  Bookmark,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  Compass,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { Card } from '../components/ui/Card'

const FEATURES = [
  {
    icon: Compass,
    title: 'Global Geocoding & Map Search',
    description:
      'Search cities, districts, and street addresses worldwide or click directly on the map to reverse-geocode candidate coordinates.',
  },
  {
    icon: Zap,
    title: 'Nearby EV Station Discovery',
    description:
      'Inspect existing charging networks within configurable radii, including operator details, connector types, and maximum power output.',
  },
  {
    icon: Building2,
    title: 'Commercial & Road Infrastructure',
    description:
      'Explore nearby retail hubs, supermarkets, parking, hospitality, and traffic road segments around any candidate location.',
  },
  {
    icon: BarChart3,
    title: 'Suitability Scoring Engine',
    description:
      'Evaluate coverage gaps, commercial density, and road proximity with transparent factor breakdowns and clear explanations.',
  },
  {
    icon: GitCompareArrows,
    title: 'Side-by-Side Site Comparison',
    description:
      'Compare 2 to 4 candidate locations in one structured matrix to identify the highest-scoring site for deployment.',
  },
  {
    icon: Bookmark,
    title: 'Shortlist & Custom Preferences',
    description:
      'Save promising sites to your account shortlist and configure preferred charger types and factor weighting rules.',
  },
]

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Locate Candidate Areas',
    description:
      'Search by place name or drop a pin on the interactive map to inspect coordinates and nearby EV charging stations.',
  },
  {
    step: '02',
    title: 'Audit Local Infrastructure',
    description:
      'Filter commercial amenities, parking facilities, and arterial corridors within 1 km to 5 km of the site.',
  },
  {
    step: '03',
    title: 'Run Suitability Analysis',
    description:
      'Compute coverage gap, commercial availability, and road proximity scores backed by live geospatial APIs.',
  },
  {
    step: '04',
    title: 'Compare & Shortlist',
    description:
      'Benchmark multiple candidate sites side by side and save top performers to your persistent shortlist.',
  },
]

const USE_CASES = [
  {
    title: 'Charge Point Operators',
    points: [
      'Spot underserved corridors with high distance to nearest existing chargers.',
      'Validate commercial amenities like supermarkets and malls for dwell-time charging.',
    ],
  },
  {
    title: 'Municipal & Urban Planners',
    points: [
      'Identify coverage gaps across districts using live station proximity data.',
      'Evaluate road-class accessibility and traffic flow before permitting.',
    ],
  },
  {
    title: 'Commercial Property Owners',
    points: [
      'Compare multiple parking lots or retail properties in a unified scoring matrix.',
      'Export clear suitability factors to guide infrastructure investment.',
    ],
  },
]

function LandingPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="landing-shell">
      <header className="landing-header">
        <div className="landing-container landing-header-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-logo-icon">
              <Zap size={18} />
            </span>
            <span>GridPulse EV</span>
          </Link>

          <nav className="landing-nav" aria-label="Landing navigation">
            <a href="#features">Features</a>
            <a href="#workflow">How It Works</a>
            <a href="#use-cases">Use Cases</a>
          </nav>

          <div className="landing-header-actions">
            {isAuthenticated ? (
              <Link to="/overview" className="btn btn-primary btn-md">
                Open Workspace <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-md">
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary btn-md">
                  Get Started <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="landing-container hero-grid">
            <div>
              <span className="hero-eyebrow">
                <MapPin size={13} /> Geospatial EV Infrastructure Planning
              </span>

              <h1 className="hero-title">
                Data-driven site selection for{' '}
                <span>EV charging networks.</span>
              </h1>

              <p className="hero-copy">
                Evaluate candidate charging locations with real-time station
                coverage analysis, nearby commercial infrastructure discovery,
                road proximity scoring, and multi-site comparison.
              </p>

              <div className="hero-cta-row">
                <Link
                  to={isAuthenticated ? '/overview' : '/signup'}
                  className="btn btn-primary btn-lg"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Start Planning Free'}
                  <ArrowRight size={17} />
                </Link>
                <a href="#workflow" className="btn btn-secondary btn-lg">
                  See How It Works
                </a>
              </div>

              <div className="hero-trust-row">
                <span className="hero-trust-item">
                  <CheckCircle2 size={15} /> Live station &amp; POI discovery
                </span>
                <span className="hero-trust-item">
                  <ShieldCheck size={15} /> Transparent scoring methodology
                </span>
                <span className="hero-trust-item">
                  <SlidersHorizontal size={15} /> Custom planner weights
                </span>
              </div>
            </div>

            <div className="hero-preview-card" aria-label="Platform capability preview">
              <div className="preview-topbar">
                <div className="preview-topbar-title">
                  <MapPin size={15} color="#059669" />
                  <span>Site Suitability Workspace</span>
                </div>
                <span className="badge badge-emerald">Sample Preview</span>
              </div>

              <div className="preview-canvas">
                <div className="preview-corridor c1" />
                <div className="preview-corridor c2" />
                <div className="preview-corridor c3" />
                <div className="preview-radius" />

                <span
                  className="preview-node candidate"
                  title="Candidate Location"
                >
                  <MapPin size={16} />
                </span>
                <span
                  className="preview-node station s1"
                  title="Existing EV Station"
                >
                  <Zap size={12} />
                </span>
                <span
                  className="preview-node station s2"
                  title="Existing EV Station"
                >
                  <Zap size={12} />
                </span>
                <span className="preview-node poi p1" />
                <span className="preview-node poi p2" />
                <span className="preview-node poi p3" />
              </div>

              <div className="preview-metrics">
                <div className="preview-metric-box">
                  <span>Coverage Gap</span>
                  <strong className="tabular">40% wt</strong>
                </div>
                <div className="preview-metric-box">
                  <span>Commercial POIs</span>
                  <strong className="tabular">35% wt</strong>
                </div>
                <div className="preview-metric-box">
                  <span>Road Proximity</span>
                  <strong className="tabular">25% wt</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section" id="features">
          <div className="landing-container">
            <div className="section-header-center">
              <span className="section-kicker">Platform Capabilities</span>
              <h2>Everything needed to qualify a charging site</h2>
              <p>
                Built around live geocoding, station density, commercial
                infrastructure, and road traffic telemetry.
              </p>
            </div>

            <div className="grid-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon
                return (
                  <Card key={feature.title} interactive className="feature-item-card">
                    <div className="feature-icon">
                      <Icon size={20} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        <section className="landing-section subtle" id="workflow">
          <div className="landing-container">
            <div className="section-header-center">
              <span className="section-kicker">How It Works</span>
              <h2>From location search to ranked shortlist</h2>
              <p>
                A structured four-step workflow keeps site discovery, analysis,
                and comparison connected.
              </p>
            </div>

            <div className="steps-grid">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="step-card">
                  <div className="step-number">{item.step}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section" id="use-cases">
          <div className="landing-container">
            <div className="section-header-center">
              <span className="section-kicker">Use Cases</span>
              <h2>Designed for real infrastructure planning teams</h2>
              <p>
                Whether expanding a regional fast-charging corridor or auditing
                a single retail site, GridPulse EV surfaces the key signals.
              </p>
            </div>

            <div className="grid-3">
              {USE_CASES.map((item) => (
                <Card key={item.title} className="feature-item-card">
                  <h3>{item.title}</h3>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      color: 'var(--color-ink-500)',
                      fontSize: 13.5,
                    }}
                  >
                    {item.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="landing-container cta-band-inner">
            <div>
              <h2>Ready to evaluate your next EV station site?</h2>
              <p>
                Create an account to search worldwide locations, inspect nearby
                infrastructure, and save shortlisted sites.
              </p>
            </div>

            <Link
              to={isAuthenticated ? '/map-planner' : '/signup'}
              className="btn btn-emerald btn-lg"
            >
              {isAuthenticated ? 'Launch Map Planner' : 'Create Free Account'}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand-logo">
                <span className="brand-logo-icon">
                  <Zap size={17} />
                </span>
                <span>GridPulse EV</span>
              </Link>
              <p>
                EV Charging Station Location Planner for geospatial coverage
                analysis, infrastructure discovery, and candidate site scoring.
              </p>
            </div>

            <div className="footer-col">
              <h4>Platform</h4>
              <ul>
                <li><a href="#features">Features</a></li>
                <li><a href="#workflow">How It Works</a></li>
                <li><a href="#use-cases">Use Cases</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Workspace</h4>
              <ul>
                <li><Link to="/login">Log in</Link></li>
                <li><Link to="/signup">Create Account</Link></li>
                <li><Link to="/map-planner">Map Planner</Link></li>
                <li><Link to="/site-analysis">Site Analysis</Link></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>GridPulse EV — EV Charging Station Location Planner</span>
            <span>Worldwide station &amp; geospatial planning workspace</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
