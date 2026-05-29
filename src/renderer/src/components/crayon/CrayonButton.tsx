import { type CSSProperties, type ReactNode, type ButtonHTMLAttributes } from 'react'

interface CrayonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

const sizeStyles: Record<string, CSSProperties> = {
  sm: { padding: 'var(--space-1) var(--space-3)', fontSize: 'var(--text-sm)', fontFamily: 'var(--font-body)' },
  md: { padding: 'var(--space-2) var(--space-5)', fontSize: 'var(--text-md)', fontFamily: 'var(--font-body)' },
  lg: { padding: 'var(--space-3) 28px', fontSize: 'var(--text-lg)', fontFamily: 'var(--font-body)' }
}

const variantStyles: Record<string, CSSProperties> = {
  primary: {
    backgroundColor: 'var(--accent)',
    color: 'var(--text-on-accent)',
    border: '1px solid var(--accent-hover)',
    boxShadow: 'none'
  },
  secondary: {
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow-sm)'
  },
  ghost: {
    backgroundColor: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-soft)',
    boxShadow: 'none'
  }
}

export function CrayonButton({
  variant = 'primary',
  size = 'md',
  children,
  disabled,
  className = '',
  style,
  ...rest
}: CrayonButtonProps) {
  return (
    <button
      className={`crayon-btn crayon-btn-${variant} ${className}`}
      disabled={disabled}
      style={{
        ...sizeStyles[size],
        ...variantStyles[variant],
        borderRadius: 'var(--radius-md)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        fontWeight: 600,
        letterSpacing: '0.01em',
        transition: 'all var(--motion-base) var(--ease-standard)',
        outline: 'none',
        ...style
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          const target = e.currentTarget
          if (variant === 'primary') {
            target.style.backgroundColor = 'var(--accent-hover)'
            target.style.boxShadow = 'var(--shadow-md)'
          } else if (variant === 'secondary') {
            target.style.boxShadow = 'var(--shadow-md)'
            target.style.borderColor = 'var(--accent)'
          } else {
            target.style.backgroundColor = 'var(--surface-elevated)'
            target.style.borderColor = 'var(--accent)'
            target.style.boxShadow = 'var(--shadow-sm)'
          }
          target.style.transform = 'translateY(-1px)'
        }
      }}
      onMouseLeave={(e) => {
        const target = e.currentTarget
        if (variant === 'primary') {
          target.style.backgroundColor = 'var(--accent)'
          target.style.boxShadow = 'none'
        } else if (variant === 'secondary') {
          target.style.boxShadow = 'var(--shadow-sm)'
          target.style.borderColor = 'var(--border)'
        } else {
          target.style.backgroundColor = 'var(--bg-tertiary)'
          target.style.borderColor = 'var(--border-soft)'
          target.style.boxShadow = 'none'
        }
        target.style.transform = 'translate(0, 0)'
      }}
      {...rest}
    >
      {children}
    </button>
  )
}
