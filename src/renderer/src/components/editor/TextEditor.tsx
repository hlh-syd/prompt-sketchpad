import { useState, useCallback, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { useApp } from '../../contexts/AppContext'
import { useStorage } from '../../hooks/useStorage'
import { STORAGE_KEYS } from '../../utils/storageKeys'
import { storage } from '../../utils/storage'
import type { UserConfig } from '../../types'
import './TextEditor.css'

const defaultConfig: UserConfig = {
  avatar: '',
  name: '',
  fontSize: 16,
  lineHeight: 1.6,
  selectionColor: '#BF9361',
  theme: 'dark',
  aiProvider: 'default',
  aliyunConfig: { endpoint: '', appId: '', apiKey: '' },
  difyConfig: { endpoint: '', appId: '', apiKey: '' }
}

export function TextEditor() {
  const { draftContent, setDraftContent, draftFormat, mdEditMode } = useApp()
  const [userConfig] = useStorage<UserConfig>(STORAGE_KEYS.USER_CONFIG, defaultConfig)
  const [editorFontSize, setEditorFontSize] = useState(userConfig.fontSize)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setEditorFontSize(userConfig.fontSize)
  }, [userConfig.fontSize])

  const saveDraft = useCallback(
    (content: string) => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }
      saveTimerRef.current = setTimeout(() => {
        storage.set(STORAGE_KEYS.DRAFT, content)
      }, 500)
    },
    []
  )

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value
      setDraftContent(value)
      saveDraft(value)
    },
    [setDraftContent, saveDraft]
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
        setDraftContent(newVal)
        saveDraft(newVal)
        requestAnimationFrame(() => {
          target.selectionStart = target.selectionEnd = start + 2
        })
      }
    },
    [setDraftContent, saveDraft]
  )

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLTextAreaElement>) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        setEditorFontSize((prev) => {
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
      const rect = (e.currentTarget as HTMLElement).parentElement?.getBoundingClientRect()
      if (!rect) return
      setContextMenu({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      })
    },
    []
  )

  const handleSelectAll = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.select()
    }
    setContextMenu(null)
  }, [])

  useEffect(() => {
    const handler = () => setContextMenu(null)
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [])

  const isPreview = draftFormat === 'md' && !mdEditMode

  const editorStyle: React.CSSProperties = {
    fontSize: editorFontSize,
    lineHeight: userConfig.lineHeight
  }

  return (
    <div className="text-editor paper-texture">
      {isPreview ? (
        <div
          className="text-editor-preview"
          style={{ fontSize: editorFontSize, lineHeight: userConfig.lineHeight }}
        >
          <ReactMarkdown>{draftContent}</ReactMarkdown>
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          className={`text-editor-textarea ${draftFormat === 'txt' ? 'text-editor-textarea-mono' : ''}`}
          value={draftContent}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onWheel={handleWheel}
          onContextMenu={handleContextMenu}
          style={{
            ...editorStyle,
            '--editor-selection-color': userConfig.selectionColor
          } as React.CSSProperties}
          spellCheck={false}
          placeholder={draftFormat === 'md' ? '输入 Markdown 内容...' : '开始书写你的提示词...'}
        />
      )}

      {contextMenu && (
        <div
          className="text-editor-context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            className="text-editor-context-menu-item"
            onClick={handleSelectAll}
          >
            全选
          </button>
        </div>
      )}
    </div>
  )
}
