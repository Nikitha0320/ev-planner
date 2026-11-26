export function ScoreRing({
  score,
  size = 112,
  strokeWidth = 9,
  caption = 'Suitability',
}) {
  const numericScore =
    typeof score === 'number' && Number.isFinite(score)
      ? Math.max(0, Math.min(100, score))
      : null

  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset =
    numericScore !== null
      ? circumference - (numericScore / 100) * circumference
      : circumference

  let strokeColor = '#059669'
  if (numericScore === null) strokeColor = '#94a3b8'
  else if (numericScore < 40) strokeColor = '#dc2626'
  else if (numericScore < 60) strokeColor = '#d97706'
  else if (numericScore < 80) strokeColor = '#0284c7'

  return (
    <div className="score-ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5ece8"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 400ms ease' }}
        />
      </svg>
      <div className="score-ring-label">
        <span
          className="score-ring-value tabular"
          style={{ fontSize: size >= 110 ? 24 : 18 }}
        >
          {numericScore !== null ? Math.round(numericScore) : '—'}
        </span>
        {caption && <span className="score-ring-caption">{caption}</span>}
      </div>
    </div>
  )
}
