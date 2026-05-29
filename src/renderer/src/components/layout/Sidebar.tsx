import { useState, useCallback, useRef, useEffect } from 'react'
import { useApp, type SidebarModule } from '../../contexts/AppContext'
import {
  CollapseIcon,
  UserIcon,
  ImportIcon,
  WorkIcon,
  ClipboardIcon,
  PromptLibraryIcon,
  TemplateIcon
} from '../icons'
import { CrayonTooltip } from '../crayon/CrayonTooltip'
import { PromptLibrary } from '../modules/PromptLibrary'
import { TemplateModule } from '../modules/TemplateModule'

interface SidebarItem {
  module: SidebarModule
  icon: typeof UserIcon
  label: string
}

const items: SidebarItem[] = [
  { module: 'user', icon: UserIcon, label: '用户' },
  { module: 'import', icon: ImportIcon, label: '导入' },
  { module: 'work', icon: WorkIcon, label: '工作' },
  { module: 'clipboard', icon: ClipboardIcon, label: '剪贴板' },
  { module: 'prompts', icon: PromptLibraryIcon, label: '提示词库' },
  { module: 'templates', icon: TemplateIcon, label: '模板' }
]

const MIN_WIDTH = 56
const MAX_WIDTH = 240
const COLLAPSE_THRESHOLD = 100

export function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, activeModule, setActiveModule } = useApp()
  const [width, setWidth] = useState(sidebarCollapsed ? MIN_WIDTH : 180)
  const isDragging = useRef(false)
  const startX = useRef(0)
  const startWidth = useRef(0)

  const isIconOnly = width < COLLAPSE_THRESHOLD

  useEffect(() => {
    if (sidebarCollapsed && width !== MIN_WIDTH) {
      setWidth(MIN_WIDTH)
    }
  }, [sidebarCollapsed, width])

  const handleCollapseToggle = useCallback(() => {
    if (sidebarCollapsed) {
      setSidebarCollapsed(false)
      setWidth(180)
    } else {
      setSidebarCollapsed(true)
      setWidth(MIN_WIDTH)
    }
  }, [sidebarCollapsed, setSidebarCollapsed])

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      isDragging.current = true
      startX.current = e.clientX
      startWidth.current = width
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    },
    [width]
  )

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const delta = e.clientX - startX.current
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth.current + delta))
      setWidth(newWidth)
      if (newWidth < COLLAPSE_THRESHOLD && !sidebarCollapsed) {
        setSidebarCollapsed(true)
      } else if (newWidth >= COLLAPSE_THRESHOLD && sidebarCollapsed) {
        setSidebarCollapsed(false)
      }
    }

    const handleMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [sidebarCollapsed, setSidebarCollapsed])

  return (
    <div
      className="sidebar paper-texture"
      style={{ width, minWidth: MIN_WIDTH, maxWidth: MAX_WIDTH }}
    >
      <div className="sidebar-top">
        <button
          className="sidebar-item sidebar-collapse-btn"
          onClick={handleCollapseToggle}
        >
          <CollapseIcon
            size={18}
            style={{
              transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease'
            }}
          />
          {!isIconOnly && <span className="sidebar-item-label">收起</span>}
        </button>
      </div>

      <div className="sidebar-nav">
        {items.map(({ module, icon: Icon, label }) => {
          const isActive = activeModule === module
          const btn = (
            <button
              key={module}
              className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}
              onClick={() => setActiveModule(isActive ? null : module)}
            >
              <Icon size={18} className={isActive ? 'is-active' : 'is-muted'} />
              {!isIconOnly && <span className="sidebar-item-label">{label}</span>}
            </button>
          )

          if (isIconOnly) {
            return (
              <CrayonTooltip key={module} content={label} position="right">
                {btn}
              </CrayonTooltip>
            )
          }
          return btn
        })}
      </div>

      {activeModule === 'prompts' && !isIconOnly && (
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <PromptLibrary />
        </div>
      )}

      {activeModule === 'templates' && !isIconOnly && (
        <div className="sidebar-module-content">
          <TemplateModule />
        </div>
      )}

      <div
        className="sidebar-resize-handle"
        onMouseDown={handleMouseDown}
      />
    </div>
  )
}
