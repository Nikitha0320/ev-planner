import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Zap,
  User,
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

function SignupPage() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (formData.password.length < 8 || formData.password.length > 128) {
      setError('Password must be between 8 and 128 characters.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await register({
        email: formData.email.trim(),
        password: formData.password,
      })
      setSuccess('Account created successfully. Redirecting to login...')
      setTimeout(() => {
        navigate('/login', {
          state: { registeredEmail: formData.email.trim() },
        })
      }, 900)
    } catch (err) {
      setError(err.message || 'Unable to create your account.')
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
          <h2>Plan high-impact EV charging locations with confidence.</h2>
          <p>
            Create your planning account to evaluate coverage gaps, inspect
            commercial infrastructure, and shortlist candidate sites.
          </p>

          <ul className="auth-aside-list">
            <li>
              <CheckCircle2 size={17} />
              <span>Interactive worldwide geocoding and map inspection</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Live EV station, POI, and road segment telemetry</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Persistent shortlist and customizable scoring weights</span>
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
            <h1>Create your account</h1>
            <p>Start planning EV charging locations in minutes.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label className="field-label" htmlFor="signup-name">
                Full Name
              </label>
              <div className="input-wrap">
                <User size={17} />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Alex Rivera"
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="signup-email">
                Email Address
              </label>
              <div className="input-wrap">
                <Mail size={17} />
                <input
                  id="signup-email"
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
              <label className="field-label" htmlFor="signup-password">
                Password
              </label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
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

            <div className="field-group">
              <label className="field-label" htmlFor="signup-confirm">
                Confirm Password
              </label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  id="signup-confirm"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            {error && <Banner variant="error">{error}</Banner>}
            {success && <Banner variant="success">{success}</Banner>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              style={{ width: '100%', marginTop: 4 }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <ArrowRight size={17} />}
            </Button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </main>
    </div>
  )
}

export default SignupPage
