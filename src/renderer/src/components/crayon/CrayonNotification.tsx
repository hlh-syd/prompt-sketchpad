import { useEffect, type CSSProperties } from 'react'

interface CrayonNotificationProps {
  type: 'success' | 'error'
  message: string
  visible: boolean
  onClose: () => void
}

export function CrayonNotification({ type, message, visible, onClose }: CrayonNotificationProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 1000)
      return () => clearTimeout(timer)
    }
  }, [visible, onClose])

  if (!visible) return null

  const borderColor = type === 'success' ? 'var(--success)' : 'var(--danger)'

  const containerStyle: CSSProperties = {
    position: 'fixed',
    top: 16,
    right: 16,
    zIndex: 9999,
    backgroundColor: 'var(--surface-elevated)',
    borderLeft: `4px solid ${borderColor}`,
    borderRadius: 10,
    padding: '10px 18px',
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.18)',
    fontFamily: 'var(--font-body)',
    fontSize: 'var(--text-md)',
    color: 'var(--text-primary)',
    animation: 'crayon-slide-in var(--motion-fast) var(--ease-standard)',
    maxWidth: 360
  }

  return (
    <div style={containerStyle}>
      <span>{message}</span>
    </div>
  )
}
