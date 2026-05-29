import { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useStorage } from '../hooks/useStorage'
import { STORAGE_KEYS } from '../utils/storageKeys'
import { generateId } from '../utils/id'
import { getTodayStr } from '../utils/dateLocal'
import { fetchAiOptimize } from '../utils/aiOptimize'
import type { PromptGroup, PromptFile, FileFormat, CalendarEvent, Template, ClipboardItem, UserConfig } from '../types'
import { defaultUserConfig } from '../utils/defaults'

type SidebarModule = 'user' | 'import' | 'work' | 'clipboard' | 'prompts' | 'templates'
type EditorMode = 'edit' | 'user' | 'work' | 'clipboard' | 'import'

const SIDEBAR_PANEL_ONLY: SidebarModule[] = ['prompts', 'templates']

function isPanelOnlyModule(m: SidebarModule): boolean {
  return SIDEBAR_PANEL_ONLY.includes(m)
}

function toEditorMode(m: SidebarModule): EditorMode {
  if (m === 'import') return 'import'
  if (m === 'user' || m === 'work' || m === 'clipboard') return m
  return 'edit'
}

interface AppContextType {
  sidebarCollapsed: boolean
  setSidebarCollapsed: (v: boolean) => void
  activeModule: SidebarModule | null
  setActiveModule: (m: SidebarModule | null) => void
  editorMode: EditorMode
  setEditorMode: (m: EditorMode) => void
  draftContent: string
  setDraftContent: (v: string | ((prev: string) => string)) => void
  draftFormat: 'txt' | 'md'
  setDraftFormat: (v: 'txt' | 'md') => void
  mdEditMode: boolean
  setMdEditMode: (v: boolean) => void
  isPinned: boolean
  setIsPinned: (v: boolean) => void
  isMiniaturized: boolean
  setIsMiniaturized: (v: boolean) => void
  calendarEvents: CalendarEvent[]
  setCalendarEvents: (v: CalendarEvent[] | ((prev: CalendarEvent[]) => CalendarEvent[])) => void
  getEventsForDate: (date: string) => CalendarEvent | undefined
  toggleEventCompleted: (date: string, eventId: string) => void
  todayTaskStats: { red: number; green: number }
  promptGroups: PromptGroup[]
  setPromptGroups: (v: PromptGroup[] | ((prev: PromptGroup[]) => PromptGroup[])) => void
  addGroup: (name: string) => string
  removeGroup: (groupId: string) => void
  addFileToGroup: (groupId: string, name: string, format: FileFormat, content?: string) => void
  removeFileFromGroup: (groupId: string, fileId: string) => void
  updateFile: (groupId: string, fileId: string, updates: Partial<Pick<PromptFile, 'content' | 'name' | 'format'>>) => void
  pinnedFileId: string | null
  setPinnedFileId: (id: string | null) => void
  clipboardHistory: ClipboardItem[]
  addToClipboard: (content: string, type: 'copy' | 'cut') => void
  removeFromClipboard: (id: string) => void
  templates: Template[]
  addTemplate: (name: string, content: string) => void
  removeTemplate: (id: string) => void
  getTemplateById: (id: string) => Template | undefined
  userConfig: UserConfig
  setUserConfig: (v: UserConfig | ((prev: UserConfig) => UserConfig)) => void
  elapsedSeconds: number
  timerPaused: boolean
  toggleTimerPause: () => void
  aiOptimizing: boolean
  optimizedContent: string
  showDiffComparison: boolean
  runAiOptimize: () => Promise<{ ok: boolean; error?: string }>
  closeDiffComparison: () => void
  applyOptimizedContent: (content: string) => void
  taskToggleAnimationTick: number
  lastToggledItemIndex: number | null
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useStorage<boolean>(
    STORAGE_KEYS.SIDEBAR_COLLAPSED,
    false
  )
  const [activeModule, setActiveModuleRaw] = useStorage<SidebarModule | null>(
    'crayon_active_module',
    null
  )
  const [editorMode, setEditorMode] = useStorage<EditorMode>(
    'crayon_editor_mode',
    'edit'
  )
  const [draftContent, setDraftContent] = useStorage<string>(
    STORAGE_KEYS.DRAFT,
    ''
  )
  const [draftFormat, setDraftFormat] = useStorage<'txt' | 'md'>(
    'crayon_draft_format',
    'txt'
  )
  const [mdEditMode, setMdEditMode] = useStorage<boolean>(
    'crayon_md_edit_mode',
    true
  )
  const [isPinned, setIsPinned] = useStorage<boolean>(
    'crayon_is_pinned',
    false
  )
  const [isMiniaturized, setIsMiniaturized] = useState<boolean>(false)
  const [calendarEvents, setCalendarEvents] = useStorage<CalendarEvent[]>(
    STORAGE_KEYS.CALENDAR_EVENTS,
    []
  )
  const [promptGroups, setPromptGroups] = useStorage<PromptGroup[]>(
    STORAGE_KEYS.PROMPT_GROUPS,
    []
  )
  const [pinnedFileId, setPinnedFileId] = useStorage<string | null>(
    STORAGE_KEYS.PINNED_FILE,
    null
  )
  const [templates, setTemplates] = useStorage<Template[]>(
    STORAGE_KEYS.TEMPLATES,
    []
  )
  const [clipboardHistory, setClipboardHistory] = useStorage<ClipboardItem[]>(
    STORAGE_KEYS.CLIPBOARD_HISTORY,
    []
  )
  const [userConfig, setUserConfig] = useStorage<UserConfig>(
    STORAGE_KEYS.USER_CONFIG,
    defaultUserConfig
  )

  const sessionStartedAtRef = useRef(Date.now())
  const pausedTotalRef = useRef(0)
  const pausedAtRef = useRef<number | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [timerPaused, setTimerPaused] = useState(false)

  const [aiOptimizing, setAiOptimizing] = useState(false)
  const [optimizedContent, setOptimizedContent] = useState('')
  const [showDiffComparison, setShowDiffComparison] = useState(false)
  const [taskToggleAnimationTick, setTaskToggleAnimationTick] = useState(0)
  const [lastToggledItemIndex, setLastToggledItemIndex] = useState<number | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      if (timerPaused) return
      const now = Date.now()
      const paused = pausedTotalRef.current
      setElapsedSeconds(Math.floor((now - sessionStartedAtRef.current - paused) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [timerPaused])

  const toggleTimerPause = useCallback(() => {
    setTimerPaused((prev) => {
      if (prev) {
        if (pausedAtRef.current != null) {
          pausedTotalRef.current += Date.now() - pausedAtRef.current
          pausedAtRef.current = null
        }
        return false
      }
      pausedAtRef.current = Date.now()
      return true
    })
  }, [])

  const setActiveModule = useCallback(
    (m: SidebarModule | null) => {
      if (m === null || m === activeModule) {
        setActiveModuleRaw(null)
        setEditorMode('edit')
      } else {
        setActiveModuleRaw(m)
        if (isPanelOnlyModule(m)) {
          setEditorMode('edit')
        } else {
          setEditorMode(toEditorMode(m))
        }
      }
    },
    [activeModule, setActiveModuleRaw, setEditorMode]
  )

  useEffect(() => {
    const legacy = editorMode as string
    if (legacy === 'prompts' || legacy === 'templates') {
      setEditorMode('edit')
    }
  }, [editorMode, setEditorMode])

  const getEventsForDate = useCallback(
    (date: string) => calendarEvents.find((e) => e.date === date),
    [calendarEvents]
  )

  const toggleEventCompleted = useCallback(
    (date: string, eventId: string) => {
      setCalendarEvents((prev) => {
        let toggledIndex: number | null = null
        const next = prev.map((ev) => {
          if (ev.date !== date) return ev
          const idx = ev.items.findIndex((item) => item.id === eventId)
          if (idx >= 0) toggledIndex = idx
          return {
            ...ev,
            items: ev.items.map((item) =>
              item.id === eventId ? { ...item, completed: !item.completed } : item
            )
          }
        })
        if (toggledIndex !== null) {
          setLastToggledItemIndex(toggledIndex)
          setTaskToggleAnimationTick((t) => t + 1)
        }
        return next
      })
    },
    [setCalendarEvents]
  )

  const todayTaskStats = useMemo(() => {
    const dateStr = getTodayStr()
    const todayEvent = calendarEvents.find((e) => e.date === dateStr)
    if (!todayEvent) return { red: 0, green: 0 }
    const red = todayEvent.items.filter((i) => !i.completed).length
    const green = todayEvent.items.filter((i) => i.completed).length
    return { red, green }
  }, [calendarEvents])

  const addGroup = useCallback(
    (name: string) => {
      const id = generateId()
      setPromptGroups((prev) => [
        ...prev,
        { id, name, files: [], createdAt: Date.now() }
      ])
      return id
    },
    [setPromptGroups]
  )

  const removeGroup = useCallback(
    (groupId: string) => {
      setPromptGroups((prev) => prev.filter((g) => g.id !== groupId))
      setPinnedFileId((prev) => {
        if (!prev) return null
        const group = promptGroups.find((g) => g.id === groupId)
        if (group && group.files.some((f) => f.id === prev)) return null
        return prev
      })
    },
    [setPromptGroups, setPinnedFileId, promptGroups]
  )

  const addFileToGroup = useCallback(
    (groupId: string, name: string, format: FileFormat, content = '') => {
      setPromptGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g
          const now = Date.now()
          return {
            ...g,
            files: [
              ...g.files,
              { id: generateId(), name, content, format, createdAt: now, updatedAt: now }
            ]
          }
        })
      )
    },
    [setPromptGroups]
  )

  const removeFileFromGroup = useCallback(
    (groupId: string, fileId: string) => {
      setPromptGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g
          return { ...g, files: g.files.filter((f) => f.id !== fileId) }
        })
      )
      setPinnedFileId((prev) => (prev === fileId ? null : prev))
    },
    [setPromptGroups, setPinnedFileId]
  )

  const updateFile = useCallback(
    (groupId: string, fileId: string, updates: Partial<Pick<PromptFile, 'content' | 'name' | 'format'>>) => {
      setPromptGroups((prev) =>
        prev.map((g) => {
          if (g.id !== groupId) return g
          return {
            ...g,
            files: g.files.map((f) => {
              if (f.id !== fileId) return f
              return { ...f, ...updates, updatedAt: Date.now() }
            })
          }
        })
      )
    },
    [setPromptGroups]
  )

  const addTemplate = useCallback(
    (name: string, content: string) => {
      const t: Template = { id: generateId(), name, content, createdAt: Date.now() }
      setTemplates((prev) => [...prev, t])
    },
    [setTemplates]
  )

  const removeTemplate = useCallback(
    (id: string) => {
      setTemplates((prev) => prev.filter((t) => t.id !== id))
    },
    [setTemplates]
  )

  const getTemplateById = useCallback(
    (id: string) => templates.find((t) => t.id === id),
    [templates]
  )

  const addToClipboard = useCallback(
    (content: string, type: 'copy' | 'cut') => {
      setClipboardHistory((prev) => {
        const item: ClipboardItem = {
          id: generateId(),
          content,
          timestamp: Date.now(),
          type
        }
        const next = [item, ...prev]
        return next.slice(0, 50)
      })
    },
    [setClipboardHistory]
  )

  const removeFromClipboard = useCallback(
    (id: string) => {
      setClipboardHistory((prev) => prev.filter((item) => item.id !== id))
    },
    [setClipboardHistory]
  )

  const runAiOptimize = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    if (aiOptimizing) return { ok: false, error: '正在优化中' }
    if (!draftContent.trim()) return { ok: false, error: '草稿内容为空' }

    const provider = userConfig.aiProvider
    const config =
      provider === 'dify' ? userConfig.difyConfig : userConfig.aliyunConfig
    if (!config.endpoint || !config.apiKey) {
      return { ok: false, error: '请先完善 AI 配置信息' }
    }

    setAiOptimizing(true)
    try {
      const result = await fetchAiOptimize(provider, config, draftContent)
      if (result) {
        setOptimizedContent(result)
        setShowDiffComparison(true)
        return { ok: true }
      }
      return { ok: false, error: 'AI 未返回有效内容' }
    } catch (err) {
      return {
        ok: false,
        error: `AI 优化失败: ${err instanceof Error ? err.message : String(err)}`
      }
    } finally {
      setAiOptimizing(false)
    }
  }, [aiOptimizing, draftContent, userConfig])

  const closeDiffComparison = useCallback(() => {
    setShowDiffComparison(false)
  }, [])

  const applyOptimizedContent = useCallback(
    (content: string) => {
      setDraftContent(content)
      setShowDiffComparison(false)
    },
    [setDraftContent]
  )

  useEffect(() => {
    if (typeof window !== 'undefined' && window.api?.clipboardStartWatching) {
      window.api.clipboardStartWatching()
      const cleanup = window.api.onClipboardChanged((text: string) => {
        addToClipboard(text, 'copy')
      })
      return () => {
        cleanup()
        window.api?.clipboardStopWatching?.()
      }
    }
  }, [addToClipboard])

  return (
    <AppContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        activeModule,
        setActiveModule,
        editorMode,
        setEditorMode,
        draftContent,
        setDraftContent,
        draftFormat,
        setDraftFormat,
        mdEditMode,
        setMdEditMode,
        isPinned,
        setIsPinned,
        isMiniaturized,
        setIsMiniaturized,
        calendarEvents,
        setCalendarEvents,
        getEventsForDate,
        toggleEventCompleted,
        todayTaskStats,
        promptGroups,
        setPromptGroups,
        addGroup,
        removeGroup,
        addFileToGroup,
        removeFileFromGroup,
        updateFile,
        pinnedFileId,
        setPinnedFileId,
        clipboardHistory,
        addToClipboard,
        removeFromClipboard,
        templates,
        addTemplate,
        removeTemplate,
        getTemplateById,
        userConfig,
        setUserConfig,
        elapsedSeconds,
        timerPaused,
        toggleTimerPause,
        aiOptimizing,
        optimizedContent,
        showDiffComparison,
        runAiOptimize,
        closeDiffComparison,
        applyOptimizedContent,
        taskToggleAnimationTick,
        lastToggledItemIndex
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export type { SidebarModule, EditorMode }
