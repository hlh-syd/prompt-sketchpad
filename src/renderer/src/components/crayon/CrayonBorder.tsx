import { type ReactNode } from 'react'

interface CrayonBorderProps {
  children: ReactNode
  color?: string
  strokeWidth?: number
  borderRadius?: number
}

function wobblePath(w: number, h: number, r: number): string {
  const jitter = () => (Math.random() - 0.5) * 3
  const top = `M ${r + jitter()},${jitter()} L ${w - r + jitter()},${jitter()}`
  const right = `Q ${w + jitter()},${jitter()} ${w + jitter()},${r + jitter()} L ${w + jitter()},${h - r + jitter()}`
  const bottom = `Q ${w + jitter()},${h + jitter()} ${w - r + jitter()},${h + jitter()} L ${r + jitter()},${h + jitter()}`
  const left = `Q ${jitter()},${h + jitter()} ${jitter()},${h - r + jitter()} L ${jitter()},${r + jitter()}`
  const close = `Q ${jitter()},${jitter()} ${r + jitter()},${jitter()}`
  return `${top} ${right} ${bottom} ${left} ${close}`
}

export function CrayonBorder({
  children,
  color = 'var(--border)',
  strokeWidth = 2,
  borderRadius = 12
}: CrayonBorderProps) {
  const seed = Math.random()
  const w = 100
  const h = 100

  return (
    <div style={{ position: 'relative' }}>
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1
        }}
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id={`crayon-${seed}`}>
            <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="3" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.5" />
          </filter>
        </defs>
        <path
          d={wobblePath(w, h, borderRadius * (100 / 100))}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 0.8}
          filter={`url(#crayon-${seed})`}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div style={{ position: 'relative', zIndex: 0 }}>
        {children}
      </div>
    </div>
  )
}
