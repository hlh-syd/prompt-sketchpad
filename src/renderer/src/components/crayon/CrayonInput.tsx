import { type InputHTMLAttributes } from 'react'

interface CrayonInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
  className?: string
}

export function CrayonInput({
  value,
  onChange,
  placeholder,
  type = 'text',
  className = '',
  style,
  ...rest
}: CrayonInputProps) {
  return (
    <div className={`crayon-input-wrapper ${className}`} style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: 'var(--space-2) var(--space-3)',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-body)',
          fontSize: 'var(--text-md)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
          outline: 'none',
          transition: 'border-color var(--motion-base) var(--ease-standard), box-shadow var(--motion-base) var(--ease-standard), background-color var(--motion-base) var(--ease-standard)',
          ...style
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--accent)'
          e.currentTarget.style.boxShadow = '0 0 0 2px var(--focus-ring)'
          e.currentTarget.style.backgroundColor = 'var(--surface-elevated)'
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)'
          e.currentTarget.style.boxShadow = 'none'
          e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'
        }}
        {...rest}
      />
      <svg
        style={{
          position: 'absolute',
          bottom: -1,
          left: 0,
          width: '100%',
          height: 3,
          pointerEvents: 'none'
        }}
        viewBox="0 0 200 3"
        preserveAspectRatio="none"
      >
        <path
          d="M 0,1.5 C 30,0.5 60,2.5 100,1.5 C 140,0.5 170,2.5 200,1.5"
          fill="none"
          stroke="var(--border)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
