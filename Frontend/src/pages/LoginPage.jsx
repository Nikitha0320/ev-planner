import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { Button } from '../components/ui/Button'
import { Banner } from '../components/ui/StateFeedback'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const prefilledEmail = location.state?.registeredEmail || ''
  const redirectTarget = location.state?.from?.pathname || '/overview'

  const [formData, setFormData] = useState({
    email: prefilledEmail,
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!formData.email.trim() || !formData.password) {
      setError('Please enter your email and password.')
      return
    }

    if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      })
      navigate(redirectTarget, { replace: true })
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Link to="/" className="auth-aside-brand">
          <span className="brand-logo-icon">
            <Zap size={18} />
          </span>
          <span>GridPulse EV</span>
        </Link>

        <div className="auth-aside-content">
          <h2>Welcome back to your EV planning workspace.</h2>
          <p>
            Continue analyzing candidate charging sites, reviewing nearby
            infrastructure, and comparing suitability scores.
          </p>

          <ul className="auth-aside-list">
            <li>
              <CheckCircle2 size={17} />
              <span>Access your saved location shortlist</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Compare up to four sites side by side</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Manage charger and scoring preferences</span>
            </li>
          </ul>
        </div>

        <p className="auth-aside-foot">
          GridPulse EV · Charging Infrastructure Intelligence
        </p>
      </aside>

      <main className="auth-main">
        <Link to="/" className="brand-logo auth-mobile-brand">
          <span className="brand-logo-icon">
            <Zap size={18} />
          </span>
          <span>GridPulse EV</span>
        </Link>

        <div className="auth-card">
          <div className="auth-card-header">
            <h1>Log in to GridPulse EV</h1>
            <p>Enter your account credentials to open your workspace.</p>
          </div>

          {prefilledEmail && !error && (
            <Banner variant="success" className="mb-3">
              Account created. Sign in with your new credentials.
            </Banner>
          )}

          <form
            className="auth-form"
            style={{ marginTop: prefilledEmail ? 16 : 0 }}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="field-group">
              <label className="field-label" htmlFor="login-email">
                Email Address
              </label>
              <div className="input-wrap">
                <Mail size={17} />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && <Banner variant="error">{error}</Banner>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              style={{ width: '100%', marginTop: 4 }}
            >
              {loading ? 'Signing in...' : 'Log In'}
              {!loading && <ArrowRight size={17} />}
            </Button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Create account</Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export default LoginPage
