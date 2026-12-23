// progress as a rope of paper lanterns: each finished step lights one
export function Lanterns({ done, all, label }: { done: number; all: number; label: string }) {
  const n = Math.min(all, 12)
  const lit = all ? (done / all) * n : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={all}
      aria-valuenow={done}
      className="w-full"
    >
      <svg
        viewBox={`0 0 ${n * 20} 24`}
        className="block h-7 w-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <path d={`M0 4Q${n * 10} 10 ${n * 20} 4`} fill="none" stroke="var(--mute)" strokeWidth="1.5" />
        {Array.from({ length: n }, (_, i) => {
          const on = i + 1 <= lit + 0.001
          return (
            <g key={i} transform={`translate(${i * 20 + 10} ${5 + 3 * (1 - ((i + 0.5) / n - 0.5) ** 2 * 4)})`}>
              <rect x="-3" y="-1" width="6" height="2.4" rx="1" fill="var(--ink)" />
              <ellipse
                cy="6.5"
                rx="6"
                ry="6"
                fill={on ? 'var(--sun)' : 'var(--card)'}
                stroke={on ? 'var(--ink)' : 'var(--mute)'}
                strokeWidth="1.5"
                style={{ transition: 'fill 250ms' }}
              />
              <rect x="-2.5" y="12" width="5" height="1.8" rx=".9" fill="var(--ink)" />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
