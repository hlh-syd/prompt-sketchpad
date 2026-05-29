import { useRef, useEffect, useCallback } from 'react'
import './LiquidOrb.css'

interface LiquidOrbProps {
  size: number
  timerText: string
  timerPaused: boolean
}

const CRAYON_COLORS = [
  { r: 191, g: 147, b: 97 },
  { r: 212, g: 177, b: 139 },
  { r: 143, g: 114, b: 89 },
  { r: 188, g: 111, b: 95 },
  { r: 127, g: 166, b: 120 },
  { r: 109, g: 127, b: 149 },
  { r: 149, g: 131, b: 111 },
  { r: 79, g: 64, b: 53 }
]

const BLOB_COUNT = 6
const FIXED_RADIUS_RATIO = 0.46

interface Blob {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: typeof CRAYON_COLORS[number]
  phase: number
  speed: number
}

function createBlobs(): Blob[] {
  return Array.from({ length: BLOB_COUNT }, (_, i) => ({
    x: 0.5 + (Math.random() - 0.5) * 0.3,
    y: 0.5 + (Math.random() - 0.5) * 0.3,
    vx: (Math.random() - 0.5) * 0.0015,
    vy: (Math.random() - 0.5) * 0.0015,
    radius: 0.22 + Math.random() * 0.1,
    color: CRAYON_COLORS[i % CRAYON_COLORS.length],
    phase: Math.random() * Math.PI * 2,
    speed: 0.25 + Math.random() * 0.35
  }))
}

export function LiquidOrb({ size, timerText, timerPaused }: LiquidOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animFrameRef = useRef<number>(0)
  const timeRef = useRef(0)
  const blobsRef = useRef<Blob[]>(createBlobs())

  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      const baseRadius = Math.min(w, h) * FIXED_RADIUS_RATIO

      const blobs = blobsRef.current
      for (const blob of blobs) {
        blob.phase += blob.speed * 0.012
        blob.x += blob.vx + Math.sin(blob.phase) * 0.0006
        blob.y += blob.vy + Math.cos(blob.phase * 0.7) * 0.0006
        if (blob.x < 0.22 || blob.x > 0.78) blob.vx *= -1
        if (blob.y < 0.22 || blob.y > 0.78) blob.vy *= -1
        blob.x = Math.max(0.22, Math.min(0.78, blob.x))
        blob.y = Math.max(0.22, Math.min(0.78, blob.y))
      }

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2)
      ctx.closePath()
      ctx.clip()

      for (const blob of blobs) {
        const bx = blob.x * w
        const by = blob.y * h
        const br = blob.radius * Math.min(w, h)
        const { r, g, b } = blob.color
        const alpha = 0.38

        const blobGrad = ctx.createRadialGradient(bx, by, 0, bx, by, br)
        blobGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`)
        blobGrad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${alpha * 0.45})`)
        blobGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
        ctx.fillStyle = blobGrad
        ctx.fillRect(0, 0, w, h)
      }

      const highlightGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.2,
        cy - baseRadius * 0.25,
        0,
        cx,
        cy,
        baseRadius * 0.75
      )
      highlightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)')
      highlightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = highlightGrad
      ctx.fillRect(0, 0, w, h)

      ctx.restore()

      ctx.save()
      ctx.font = `${Math.max(10, size * 0.16)}px 'JetBrains Mono', monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = timerPaused ? '#BC6F5F' : '#7FA678'
      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
      ctx.fillText(timerText, cx, cy)
      ctx.restore()
    },
    [timerText, timerPaused, size]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const animate = () => {
      timeRef.current += 0.016
      draw(ctx, size, size)
      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [size, draw])

  return <canvas ref={canvasRef} className="liquid-orb" />
}
