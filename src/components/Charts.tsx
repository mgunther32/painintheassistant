// Lightweight dependency-free SVG charts, styled to the app theme.

interface Point {
  label: string
  value: number
}

export function LineChart({
  data,
  height = 160,
  color = '#34d399',
  unit = '',
  fill = true,
}: {
  data: Point[]
  height?: number
  color?: string
  unit?: string
  fill?: boolean
}) {
  const width = 320
  const pad = { top: 16, right: 12, bottom: 22, left: 34 }
  const iw = width - pad.left - pad.right
  const ih = height - pad.top - pad.bottom

  if (data.length === 0) {
    return <div className="py-8 text-center text-sm text-faint">No data yet</div>
  }

  const values = data.map((d) => d.value)
  let min = Math.min(...values)
  let max = Math.max(...values)
  if (min === max) {
    min = min - 1
    max = max + 1
  }
  const range = max - min
  min = min - range * 0.1
  max = max + range * 0.1

  const x = (i: number) =>
    pad.left + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw)
  const y = (v: number) => pad.top + ih - ((v - min) / (max - min)) * ih

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`)
    .join(' ')
  const areaPath =
    data.length > 0
      ? `${linePath} L ${x(data.length - 1).toFixed(1)} ${(pad.top + ih).toFixed(1)} L ${x(0).toFixed(1)} ${(pad.top + ih).toFixed(1)} Z`
      : ''

  const gridLines = 3
  const ticks = Array.from({ length: gridLines + 1 }, (_, i) => min + (i / gridLines) * (max - min))

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t, i) => (
        <g key={i}>
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={y(t)}
            y2={y(t)}
            stroke="var(--c-line)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <text x={4} y={y(t) + 3} fontSize="9" fill="var(--c-faint)">
            {Math.round(t)}
          </text>
        </g>
      ))}
      {fill && areaPath && <path d={areaPath} fill="url(#lineFill)" />}
      <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((d, i) => (
        <circle key={i} cx={x(i)} cy={y(d.value)} r={data.length > 20 ? 0 : 3} fill={color} />
      ))}
      {/* x labels: show a few */}
      {data.map((d, i) => {
        const show =
          data.length <= 6 || i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)
        if (!show) return null
        return (
          <text key={i} x={x(i)} y={height - 6} fontSize="9" fill="var(--c-faint)" textAnchor="middle">
            {d.label}
          </text>
        )
      })}
      {unit && (
        <text x={width - pad.right} y={12} fontSize="9" fill="var(--c-faint)" textAnchor="end">
          {unit}
        </text>
      )}
    </svg>
  )
}

export function BarChart({
  data,
  height = 160,
  color = '#22d3ee',
  goal,
}: {
  data: Point[]
  height?: number
  color?: string
  goal?: number
}) {
  const width = 320
  const pad = { top: 14, right: 10, bottom: 22, left: 28 }
  const iw = width - pad.left - pad.right
  const ih = height - pad.top - pad.bottom

  if (data.length === 0) {
    return <div className="py-8 text-center text-sm text-faint">No data yet</div>
  }

  const max = Math.max(...data.map((d) => d.value), goal ?? 0, 1)
  const barGap = 6
  const barW = Math.max(4, (iw - barGap * (data.length - 1)) / data.length)
  const y = (v: number) => pad.top + ih - (v / max) * ih

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
      {[0, 0.5, 1].map((f, i) => (
        <line
          key={i}
          x1={pad.left}
          x2={width - pad.right}
          y1={pad.top + ih - f * ih}
          y2={pad.top + ih - f * ih}
          stroke="var(--c-line)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      ))}
      {goal !== undefined && goal > 0 && (
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={y(goal)}
          y2={y(goal)}
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
      )}
      {data.map((d, i) => {
        const bx = pad.left + i * (barW + barGap)
        const bh = Math.max(0, pad.top + ih - y(d.value))
        return (
          <g key={i}>
            <rect
              x={bx}
              y={y(d.value)}
              width={barW}
              height={bh}
              rx={Math.min(4, barW / 2)}
              fill={color}
              opacity={0.9}
            />
            <text
              x={bx + barW / 2}
              y={height - 6}
              fontSize="8.5"
              fill="var(--c-faint)"
              textAnchor="middle"
            >
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
