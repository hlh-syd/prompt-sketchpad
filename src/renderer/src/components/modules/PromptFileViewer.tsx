import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import { useApp } from '../../contexts/AppContext'
import { PinIcon, EditIcon, ViewIcon, CloseIcon } from '../icons'
import type { FileFormat } from '../../types'

interface PromptFileViewerProps {
  groupId: string
  fileId: string
  onClose: () => void
}

export function PromptFileViewer({ groupId, fileId, onClose }: PromptFileViewerProps) {
  const { promptGroups, updateFile, pinnedFileId, setPinnedFileId, setIsPinned } = useApp()

  const group = promptGroups.find((g) => g.id === groupId)
  const file = group?.files.find((f) => f.id === fileId)

  const [format, setFormat] = useState<FileFormat>(file?.format ?? 'txt')
  const [mdMode, setMdMode] = useState<'edit' | 'preview'>('edit')
  const [fontSize, setFontSize] = useState(14)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)

  const isPinned = pinnedFileId === fileId

  const boxRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const isDragging = useRef(false)
  const resizeDir = useRef<string | null>(null)
  const resizeStart = useRef({ x: 0, y: 0, w: 0, h: 0, l: 0, t: 0 })

  const [position, setPosition] = useState({ left: 200, top: 100 })
  const [size, setSize] = useState({ width: 480, height: 400 })

  const content = file?.content ?? ''
  const charCount = content.length
  const lineCount = content ? content.split('\n').length : 0

  useEffect(() => {
    if (file && file.format !== format) {
      setFormat(file.format)
    }
  }, [file?.format])

  useEffect(() => {
    const handler = () => setContextMenu(null)
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [])

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!file) return
      updateFile(groupId, fileId, { content: e.target.value })
    },
    [groupId, fileId, file, updateFile]
  )

  const handleFormatToggle = useCallback(
    (newFormat: FileFormat) => {
      setFormat(newFormat)
      if (file) {
        updateFile(groupId, fileId, { format: newFormat })
      }
      if (newFormat === 'txt') {
        setMdMode('edit')
      }
    },
    [groupId, fileId, file, updateFile]
  )

  const handlePin = useCallback(() => {
    if (isPinned) {
      setPinnedFileId(null)
      setIsPinned(false)
    } else {
      setPinnedFileId(fileId)
      setIsPinned(true)
    }
  }, [isPinned, fileId, setPinnedFileId, setIsPinned])

  const handleDragStart = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      isDragging.current = true
      dragOffset.current = {
        x: e.clientX - position.left,
        y: e.clientY - position.top
      }
      document.body.style.cursor = 'grabbing'
      document.body.style.userSelect = 'none'
    },
    [position]
  )

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging.current) {
        setPosition({
          left: e.clientX - dragOffset.current.x,
          top: e.clientY - dragOffset.current.y
        })
        return
      }
      if (resizeDir.current) {
        const dx = e.clientX - resizeStart.current.x
        const dy = e.clientY - resizeStart.current.y
        const dir = resizeDir.current
        const s = resizeStart.current

        let newW = s.w
        let newH = s.h
        let newL = s.l
        let newT = s.t

        if (dir.includes('e')) newW = Math.max(320, s.w + dx)
        if (dir.includes('s')) newH = Math.max(240, s.h + dy)
        if (dir.includes('w')) {
          newW = Math.max(320, s.w - dx)
          if (newW > 320) newL = s.l + dx
        }
        if (dir.includes('n')) {
          newH = Math.max(240, s.h - dy)
          if (newH > 240) newT = s.t + dy
        }

        setSize({ width: newW, height: newH })
        setPosition({ left: newL, top: newT })
      }
    }

    const handleMouseUp = () => {
      isDragging.current = false
      resizeDir.current = null
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  const handleResizeStart = useCallback(
    (dir: string) => (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      resizeDir.current = dir
      resizeStart.current = {
        x: e.clientX,
        y: e.clientY,
        w: size.width,
        h: size.height,
        l: position.left,
        t: position.top
      }
    },
    [size, position]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault()
        const target = e.currentTarget
        const start = target.selectionStart
        const end = target.selectionEnd
        const val = target.value
        const newVal = val.substring(0, start) + '  ' + val.substring(end)
        if (file) {
          updateFile(groupId, fileId, { content: newVal })
        }
        requestAnimationFrame(() => {
          target.selectionStart = target.selectionEnd = start + 2
        })
      }
    },
    [groupId, fileId, file, updateFile]
  )

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLTextAreaElement>) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        setFontSize((prev) => {
          const next = prev + (e.deltaY < 0 ? 1 : -1)
          return Math.max(10, Math.min(32, next))
        })
      }
    },
    []
  )

  const handleContextMenu = useCallback(
    (e: React.MouseEvent<HTMLTextAreaElement>) => {
      e.preventDefault()
      setContextMenu({ x: e.clientX, y: e.clientY })
    },
    []
  )

  const handleSelectAll = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.select()
    }
    setContextMenu(null)
  }, [])

  const resizeEdges = useMemo(() => {
    const edgeStyle: React.CSSProperties = {
      position: 'absolute',
      zIndex: 10
    }
    return (
      <>
        <div
          style={{ ...edgeStyle, top: 0, left: 8, right: 8, height: 4, cursor: 'n-resize' }}
          onMouseDown={handleResizeStart('n')}
        />
        <div
          style={{ ...edgeStyle, bottom: 0, left: 8, right: 8, height: 4, cursor: 's-resize' }}
          onMouseDown={handleResizeStart('s')}
        />
        <div
          style={{ ...edgeStyle, left: 0, top: 8, bottom: 8, width: 4, cursor: 'w-resize' }}
          onMouseDown={handleResizeStart('w')}
        />
        <div
          style={{ ...edgeStyle, right: 0, top: 8, bottom: 8, width: 4, cursor: 'e-resize' }}
          onMouseDown={handleResizeStart('e')}
        />
        <div
          style={{ ...edgeStyle, top: 0, left: 0, width: 8, height: 8, cursor: 'nw-resize' }}
          onMouseDown={handleResizeStart('nw')}
        />
        <div
          style={{ ...edgeStyle, top: 0, right: 0, width: 8, height: 8, cursor: 'ne-resize' }}
          onMouseDown={handleResizeStart('ne')}
        />
        <div
          style={{ ...edgeStyle, bottom: 0, left: 0, width: 8, height: 8, cursor: 'sw-resize' }}
          onMouseDown={handleResizeStart('sw')}
        />
        <div
          style={{ ...edgeStyle, bottom: 0, right: 0, width: 8, height: 8, cursor: 'se-resize' }}
          onMouseDown={handleResizeStart('se')}
        />
      </>
    )
  }, [handleResizeStart])

  if (!file) return null

  return (
    <div
      ref={boxRef}
      className={`prompt-file-viewer ${isPinned ? 'prompt-file-viewer-pinned' : ''}`}
      style={{
        left: position.left,
        top: position.top,
        width: size.width,
        height: size.height
      }}
    >
      {resizeEdges}

      <div
        className="prompt-file-viewer-topbar"
        onMouseDown={handleDragStart}
      >
        {format === 'md' && (
          <div className="prompt-file-viewer-md-toggle">
            <button
              className={`prompt-file-viewer-md-btn ${mdMode === 'edit' ? 'prompt-file-viewer-md-btn-active' : 'prompt-file-viewer-md-btn-inactive'}`}
              onClick={(e) => {
                e.stopPropagation()
                setMdMode('edit')
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <EditIcon size={14} className={mdMode === 'edit' ? 'is-active' : ''} />
            </button>
            <button
              className={`prompt-file-viewer-md-btn ${mdMode === 'preview' ? 'prompt-file-viewer-md-btn-active' : 'prompt-file-viewer-md-btn-inactive'}`}
              onClick={(e) => {
                e.stopPropagation()
                setMdMode('preview')
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <ViewIcon size={14} className={mdMode === 'preview' ? 'is-active' : ''} />
            </button>
          </div>
        )}

        <div className="prompt-file-viewer-format-toggle">
          <button
            className={`prompt-file-viewer-format-btn ${format === 'txt' ? 'prompt-file-viewer-format-btn-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              handleFormatToggle('txt')
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            TXT
          </button>
          <button
            className={`prompt-file-viewer-format-btn ${format === 'md' ? 'prompt-file-viewer-format-btn-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              handleFormatToggle('md')
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            MD
          </button>
        </div>

        <div className="prompt-file-viewer-spacer" />

        <button
          className={`prompt-file-viewer-pin-btn ${isPinned ? 'prompt-file-viewer-pin-btn-active' : ''}`}
          onClick={(e) => {
            e.stopPropagation()
            handlePin()
          }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <PinIcon size={14} filled={isPinned} className={isPinned ? 'is-active' : ''} />
        </button>

        <button
          className="prompt-file-viewer-close-btn"
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <CloseIcon size={14} />
        </button>
      </div>

      <div className="prompt-file-viewer-content">
        {format === 'md' && mdMode === 'preview' ? (
          <div
            className="prompt-file-viewer-preview"
            style={{ fontSize }}
          >
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            className="prompt-file-viewer-textarea"
            value={content}
            onChange={handleContentChange}
            onKeyDown={handleKeyDown}
            onWheel={handleWheel}
            onContextMenu={handleContextMenu}
            style={{ fontSize }}
            spellCheck={false}
            placeholder={format === 'md' ? '输入 Markdown 内容...' : '输入文本内容...'}
          />
        )}
      </div>

      <div className="prompt-file-viewer-stats">
        字数：{charCount}  行数：{lineCount}
      </div>

      {contextMenu && (
        <div
          className="prompt-file-viewer-context-menu"
          style={{ left: contextMenu.x - position.left, top: contextMenu.y - position.top }}
        >
          <button
            className="prompt-file-viewer-context-menu-item"
            onClick={handleSelectAll}
          >
            全选
          </button>
        </div>
      )}
    </div>
  )
}
