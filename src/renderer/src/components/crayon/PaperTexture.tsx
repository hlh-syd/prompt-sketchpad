import { type ReactNode } from 'react'

interface PaperTextureProps {
  children?: ReactNode
  className?: string
}

export function PaperTexture({ children, className = '' }: PaperTextureProps) {
  return (
    <div className={`paper-texture ${className}`} style={{ position: 'relative' }}>
      {children}
    </div>
  )
}
