import { useState, type CSSProperties } from 'react'

interface CrayonColorPickerProps {
  color: string
  onChange: (color: string) => void
}

const WOOD_COLORS = [
  '#BF9361', '#CEA674', '#D9B186',
  '#8F7259', '#6E5745', '#4F4035',
  '#7FA678', '#658A61', '#547349',
  '#BC6F5F', '#A85F52', '#914C3E',
  '#2D2520', '#231D19', '#191513',
  '#F1E5D3', '#C4B39F', '#95836F',
  '#6D7F95', '#859CB5', '#A6B8CA'
]

export function CrayonColorPicker({ color, onChange }: CrayonColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const swatchStyle = (c: string): CSSProperties => ({
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: c,
    border: c === color ? '2px solid var(--accent-strong)' : '1px solid var(--border)',
    cursor: 'pointer',
    transition: 'transform var(--motion-fast) var(--ease-standard), box-shadow var(--motion-base) var(--ease-standard)',
    boxShadow: c === color ? 'var(--shadow-crayon)' : 'none'
  })

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: color,
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-crayon)',
          cursor: 'pointer',
          padding: 0
        }}
      />
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: 8,
            backgroundColor: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: 12,
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1000,
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 24px)',
            gap: 6,
            animation: 'crayon-fade-in 0.15s ease'
          }}
        >
          {WOOD_COLORS.map((c) => (
            <button
              key={c}
              style={swatchStyle(c)}
              onClick={() => {
                onChange(c)
                setIsOpen(false)
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
