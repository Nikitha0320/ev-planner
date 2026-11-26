import { Card } from './ui/Card'
import { Badge } from './ui/Badge'

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = 'emerald',
  badge,
}) {
  return (
    <Card className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{title}</span>
        {Icon && (
          <div className={`stat-icon-box ${tone}`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      <div className="stat-value-row">
        <h2 className="stat-value tabular">{value}</h2>
        {badge && <Badge variant={badge.variant || 'neutral'}>{badge.text}</Badge>}
      </div>

      {description && <p className="stat-desc">{description}</p>}
    </Card>
  )
}

export default StatCard
