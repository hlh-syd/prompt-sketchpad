import type { ReactNode, ButtonHTMLAttributes } from 'react'

interface TopBarActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode
  label: string
  loading?: boolean
  loadingLabel?: string
}

export function TopBarAction({
  icon,
  label,
  loading = false,
  loadingLabel,
  className = '',
  disabled,
  title,
  ...rest
}: TopBarActionProps) {
  const displayLabel = loading && loadingLabel ? loadingLabel : label
  const displayTitle = loading ? loadingLabel ?? label : title ?? label

  return (
    <button
      type="button"
      className={`topbar-action ${loading ? 'topbar-action--loading' : ''} ${disabled && !loading ? 'topbar-action--disabled' : ''} ${className}`.trim()}
      disabled={disabled && !loading}
      aria-busy={loading}
      title={displayTitle}
      {...rest}
    >
      {loading ? <span className="topbar-action-spinner" aria-hidden /> : icon}
      <span className="topbar-action-label">{displayLabel}</span>
    </button>
  )
}
