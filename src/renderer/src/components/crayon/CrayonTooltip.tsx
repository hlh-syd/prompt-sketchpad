import { useState, type ReactNode, type CSSProperties } from 'react'

interface CrayonTooltipProps {
  content: string
  children: ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
}

const positionStyles: Record<string, CSSProperties> = {
  top: { bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: 8 },
  bottom: { top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: 8 },
  left: { right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: 8 },
  right: { left: '100%', top: '50%', transform: 'translateY(-50%)', marginLeft: 8 }
}

export function CrayonTooltip({ content, children, position = 'top' }: CrayonTooltipProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          style={{
            position: 'absolute',
            ...positionStyles[position],
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-sm)',
            padding: '6px var(--space-3)',
            borderRadius: 10,
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-paper)',
            whiteSpace: 'nowrap',
            zIndex: 1000,
            animation: 'crayon-fade-in var(--motion-fast) var(--ease-standard)',
            pointerEvents: 'none'
          }}
        >
          {content}
        </div>
      )}
    </div>
  )
}
