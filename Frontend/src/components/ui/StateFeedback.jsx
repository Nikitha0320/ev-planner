import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  AlertTriangle,
} from 'lucide-react'

const BANNER_ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
}

export function Banner({ variant = 'info', children, action, className = '' }) {
  const Icon = BANNER_ICONS[variant] || Info
  return (
    <div
      className={`banner banner-${variant} ${className}`.trim()}
      role={variant === 'error' ? 'alert' : 'status'}
    >
      <div className="banner-content">
        <Icon size={17} />
        <div>{children}</div>
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export function LoadingState({
  title = 'Loading data...',
  description = 'Fetching live information from the planning server.',
}) {
  return (
    <div className="state-panel" role="status" aria-live="polite">
      <div className="state-icon">
        <Loader2 size={22} className="spinner" />
      </div>
      <h4>{title}</h4>
      <p>{description}</p>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="state-panel">
      {Icon && (
        <div className="state-icon">
          <Icon size={22} />
        </div>
      )}
      <h4>{title}</h4>
      {description && <p>{description}</p>}
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  )
}
