import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import { formatOrbTimer } from '../../utils/dateLocal'
import { LiquidOrb } from './LiquidOrb'
import './MiniaturizeView.css'

const STORAGE_KEY = 'crayon_orb_position'
const ORB_SIZE = 80
const SNAP_DURATION = 300
const CLICK_THRESHOLD = 5
const CLICK_TIME_THRESHOLD = 250

type EdgeSide = 'left' | 'right'

interface OrbScreenPos {
  edge: EdgeSide
  screenY: number
}

function loadPosition(screenH: number): OrbScreenPos {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const pos = JSON.parse(stored) as OrbScreenPos
      const minY = screenH / 8
      const maxY = screenH - screenH / 8
      const clampedY = Math.max(minY, Math.min(maxY, pos.screenY))
      return { edge: pos.edge, screenY: clampedY }
    }
  } catch {}
  return {
    edge: 'left',
    screenY: screenH / 8
  }
}

function savePosition(pos: OrbScreenPos): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pos))
  } catch {}
}

function clampY(y: number, screenH: number): number {
  const minY = screenH / 8
  const maxY = screenH - screenH / 8
  return Math.max(minY, Math.min(maxY, y))
}

export function MiniaturizeView() {
  const { setIsMiniaturized, isPinned, elapsedSeconds, timerPaused, aiOptimizing } = useApp()
  const [isDragging, setIsDragging] = useState(false)
  const timerText = useMemo(() => formatOrbTimer(elapsedSeconds), [elapsedSeconds])

  const dragStartRef = useRef<{ screenX: number; screenY: number; time: number }>({
    screenX: 0,
    screenY: 0,
    time: 0
  })
  /** 鼠标相对球心的抓取偏移，避免拖动/误触时将窗口中心强行对齐到点击点 */
  const grabOffsetRef = useRef({ x: 0, y: 0 })
  const dragExceededRef = useRef(false)
  const orbPosRef = useRef<OrbScreenPos>({ edge: 'left', screenY: 0 })
  const initializedRef = useRef(false)

  const snapToScreenEdge = useCallback((edge: EdgeSide, screenYTop: number) => {
    orbPosRef.current = { edge, screenY: screenYTop }
    savePosition(orbPosRef.current)
    window.api.miniaturizeWindow(edge, screenYTop)
  }, [])

  const restoreFromMini = useCallback(() => {
    window.api.restoreWindow(isPinned)
    setIsMiniaturized(false)
  }, [isPinned, setIsMiniaturized])

  useEffect(() => {
    document.documentElement.classList.add('orb-mini-mode')
    return () => {
      document.documentElement.classList.remove('orb-mini-mode')
    }
  }, [])

  useEffect(() => {
    if (!initializedRef.current) {
      const screenH = screen.height
      const pos = loadPosition(screenH)
      orbPosRef.current = pos
      window.api.miniaturizeWindow(pos.edge, pos.screenY)
      initializedRef.current = true
    }
  }, [])

  const getOrbScreenCenter = useCallback((clientX: number, clientY: number) => {
    const { x: ox, y: oy } = grabOffsetRef.current
    return {
      x: window.screenX + clientX - ox,
      y: window.screenY + clientY - oy
    }
  }, [])

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    grabOffsetRef.current = {
      x: e.clientX - ORB_SIZE / 2,
      y: e.clientY - ORB_SIZE / 2
    }
    dragExceededRef.current = false
    dragStartRef.current = {
      screenX: window.screenX + e.clientX,
      screenY: window.screenY + e.clientY,
      time: Date.now()
    }
    setIsDragging(true)
  }, [])

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e: MouseEvent) => {
      const cursorX = window.screenX + e.clientX
      const cursorY = window.screenY + e.clientY
      const dx = cursorX - dragStartRef.current.screenX
      const dy = cursorY - dragStartRef.current.screenY
      if (!dragExceededRef.current) {
        if (Math.sqrt(dx * dx + dy * dy) < CLICK_THRESHOLD) return
        dragExceededRef.current = true
      }
      const { x: screenCenterX, y: screenCenterY } = getOrbScreenCenter(e.clientX, e.clientY)
      window.api.moveMiniWindow(screenCenterX, screenCenterY)
    }

    const handleMouseUp = (e: MouseEvent) => {
      const finalScreenX = window.screenX + e.clientX
      const finalScreenY = window.screenY + e.clientY
      const dx = finalScreenX - dragStartRef.current.screenX
      const dy = finalScreenY - dragStartRef.current.screenY
      const dist = Math.sqrt(dx * dx + dy * dy)
      const elapsed = Date.now() - dragStartRef.current.time

      if (dist < CLICK_THRESHOLD && elapsed < CLICK_TIME_THRESHOLD) {
        setIsDragging(false)
        restoreFromMini()
        return
      }

      const screenW = screen.width
      const screenH = screen.height
      const { x: screenCenterX, y: screenCenterY } = getOrbScreenCenter(e.clientX, e.clientY)
      const targetEdge: EdgeSide = screenCenterX <= screenW / 2 ? 'left' : 'right'
      const targetY = clampY(screenCenterY - ORB_SIZE / 2, screenH)

      snapToScreenEdge(targetEdge, targetY)
      setTimeout(() => {
        setIsDragging(false)
      }, SNAP_DURATION)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, restoreFromMini, snapToScreenEdge, getOrbScreenCenter])

  return (
    <div className="miniaturize-view">
      <div
        className="miniaturize-orb-container"
        onMouseDown={handleMouseDown}
      >
        <LiquidOrb
          size={ORB_SIZE}
          timerText={aiOptimizing ? '优化中' : timerText}
          timerPaused={timerPaused || aiOptimizing}
        />
      </div>
    </div>
  )
}
