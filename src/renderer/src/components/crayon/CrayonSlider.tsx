import { type CSSProperties } from 'react'

interface CrayonSliderProps {
  min?: number
  max?: number
  step?: number
  value: number
  onChange: (value: number) => void
  label?: string
}

export function CrayonSlider({
  min = 0,
  max = 100,
  step = 1,
  value,
  onChange,
  label
}: CrayonSliderProps) {
  const pct = ((value - min) / (max - min)) * 100

  const trackStyle: CSSProperties = {
    position: 'relative',
    width: '100%',
    height: 8,
    backgroundColor: 'var(--bg-tertiary)',
    borderRadius: 6,
    cursor: 'pointer'
  }

  const fillStyle: CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: `${pct}%`,
    backgroundColor: 'var(--accent-strong)',
    borderRadius: 6,
    transition: 'width var(--motion-fast) var(--ease-standard)'
  }

  const thumbStyle: CSSProperties = {
    position: 'absolute',
    top: '50%',
    left: `${pct}%`,
    transform: 'translate(-50%, -50%)',
    width: 18,
    height: 18,
    backgroundColor: 'var(--accent)',
    border: '1px solid var(--accent-hover)',
    borderRadius: '50%',
    boxShadow: 'var(--shadow-crayon)',
    cursor: 'grab',
    transition: 'box-shadow var(--motion-base) var(--ease-standard)'
  }

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const ratio = Math.max(0, Math.min(1, x / rect.width))
    const newVal = Math.round((min + ratio * (max - min)) / step) * step
    onChange(Math.max(min, Math.min(max, newVal)))
  }

  return (
    <div style={{ width: '100%' }}>
      {label && (
        <label style={{
          fontFamily: 'var(--font-body)',
          fontSize: 'var(--text-sm)',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          marginBottom: 4,
          display: 'block'
        }}>
          {label}: {value}
        </label>
      )}
      <div style={trackStyle} onClick={handleClick}>
        <div style={fillStyle} />
        <div style={thumbStyle} />
      </div>
    </div>
  )
}
