import { useState, useCallback } from 'react'
import { useApp } from '../../contexts/AppContext'
import { useStorage } from '../../hooks/useStorage'
import { STORAGE_KEYS } from '../../utils/storageKeys'
import { defaultUserConfig } from '../../utils/defaults'
import { generateId } from '../../utils/id'
import { formatSessionTime } from '../../utils/dateLocal'
import type { UserConfig } from '../../types'
import {
  BackIcon,
  MagicIcon,
  ClearIcon,
  SaveIcon,
  ImportIcon,
  TemplateIcon,
  MinimizeIcon,
  EditIcon,
  ViewIcon,
  PinIcon
} from '../icons'
import { TopBarAction } from './TopBarAction'
import { TopBarTodayTasks } from './TopBarTodayTasks'
import { CrayonButton } from '../crayon/CrayonButton'
import { CrayonInput } from '../crayon/CrayonInput'
import { CrayonNotification } from '../crayon/CrayonNotification'
import { FrameworkDialog } from '../modules/FrameworkDialog'
interface NotificationState {
  visible: boolean
  type: 'success' | 'error'
  message: string
}

function formatBeautify(content: string, format: 'txt' | 'md'): string {
  let lines = content.split('\n')
  lines = lines.map((line) => line.replace(/\t/g, '  '))
  lines = lines.map((line) => line.replace(/\s+$/, ''))
  const result: string[] = []
  let blankCount = 0
  for (const line of lines) {
    if (line.trim() === '') {
      blankCount++
      if (blankCount <= 2) result.push(line)
    } else {
      blankCount = 0
      result.push(line)
    }
  }
  if (format === 'md') {
    const mdResult: string[] = []
    for (let i = 0; i < result.length; i++) {
      const line = result[i]
      const isHeading = /^#{1,6}\s/.test(line.trim())
      if (isHeading) {
        if (mdResult.length > 0 && mdResult[mdResult.length - 1].trim() !== '') mdResult.push('')
        mdResult.push(line)
        if (i + 1 < result.length && result[i + 1].trim() !== '') mdResult.push('')
      } else {
        mdResult.push(line)
      }
    }
    return mdResult.join('\n')
  }
  return result.join('\n')
}

export function TopBar() {
  const {
    setActiveModule,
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
    promptGroups,
    setPromptGroups,
    addFileToGroup,
    templates,
    elapsedSeconds,
    timerPaused,
    toggleTimerPause,
    aiOptimizing,
    runAiOptimize
  } = useApp()

  const [userConfig] = useStorage<UserConfig>(STORAGE_KEYS.USER_CONFIG, defaultUserConfig)

  const [notification, setNotification] = useState<NotificationState>({
    visible: false,
    type: 'success',
    message: ''
  })

  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [saveSelectedGroupId, setSaveSelectedGroupId] = useState<string>('__new__')
  const [saveNewGroupName, setSaveNewGroupName] = useState('新分组')
  const [showTemplateDialog, setShowTemplateDialog] = useState(false)
  const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>([])
  const [showFrameworkDialog, setShowFrameworkDialog] = useState(false)

  const hasDraft = draftContent.trim().length > 0
  const isMd = draftFormat === 'md'

  const showNotify = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ visible: true, type, message })
  }, [])

  const handlePin = useCallback(() => {
    const next = !isPinned
    setIsPinned(next)
    window.api.togglePin(next)
  }, [isPinned, setIsPinned])

  const handleMinimize = useCallback(() => {
    if (isMiniaturized) {
      window.api.restoreWindow(isPinned)
      setIsMiniaturized(false)
    } else {
      setIsMiniaturized(true)
    }
  }, [isMiniaturized, isPinned, setIsMiniaturized])

  const handleBack = useCallback(() => {
    setActiveModule(null)
  }, [setActiveModule])

  const handleFormatToggle = useCallback(() => {
    if (isMd) {
      setDraftFormat('txt')
      return
    }
    setDraftFormat('md')
    setMdEditMode(true)
  }, [isMd, setDraftFormat, setMdEditMode])

  const handleFormatBeautify = useCallback(() => {
    if (!hasDraft) return
    setDraftContent(formatBeautify(draftContent, draftFormat))
    showNotify('success', '格式美化完成')
  }, [draftContent, draftFormat, hasDraft, setDraftContent, showNotify])

  const handleAiOptimize = useCallback(async () => {
    const res = await runAiOptimize()
    if (!res.ok && res.error) showNotify('error', res.error)
  }, [runAiOptimize, showNotify])

  const handleClearConfirm = useCallback(() => {
    setDraftContent('')
    setShowClearConfirm(false)
    showNotify('success', '草稿已清空')
  }, [setDraftContent, showNotify])

  const handleSaveConfirm = useCallback(() => {
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const fileName = `草稿_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
    if (saveSelectedGroupId === '__new__') {
      const newGroupId = generateId()
      const nowTs = Date.now()
      setPromptGroups((prev) => [
        ...prev,
        {
          id: newGroupId,
          name: saveNewGroupName || '新分组',
          createdAt: nowTs,
          files: [
            {
              id: generateId(),
              name: fileName,
              content: draftContent,
              format: draftFormat,
              createdAt: nowTs,
              updatedAt: nowTs
            }
          ]
        }
      ])
    } else {
      addFileToGroup(saveSelectedGroupId, fileName, draftFormat, draftContent)
    }
    setShowSaveDialog(false)
    showNotify('success', '已保存到分组')
  }, [saveSelectedGroupId, saveNewGroupName, draftContent, draftFormat, addFileToGroup, setPromptGroups, showNotify])

  const handleOpenTemplateDialog = useCallback(() => {
    setSelectedTemplateIds([])
    setShowTemplateDialog(true)
  }, [])

  const handleToggleTemplate = useCallback((id: string) => {
    setSelectedTemplateIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const handleTemplateConfirm = useCallback(() => {
    if (selectedTemplateIds.length === 0) {
      showNotify('error', '请至少选择一个模板')
      return
    }
    const chunks = templates
      .filter((t) => selectedTemplateIds.includes(t.id))
      .map((t) => t.content.trim())
      .filter(Boolean)
    if (chunks.length === 0) {
      showNotify('error', '所选模板内容为空')
      return
    }
    const insertText = chunks.join('\n\n')
    setDraftContent((prev) => prev + (prev ? '\n\n' : '') + insertText)
    setShowTemplateDialog(false)
    showNotify('success', `已插入 ${chunks.length} 个模板`)
  }, [selectedTemplateIds, setDraftContent, showNotify, templates])

  return (
    <div className="topbar" style={{ '--selection-color': userConfig.selectionColor } as React.CSSProperties}>
      <div className="topbar-main">
        <div className="topbar-controls">
          <button
            type="button"
            className="topbar-format-chip"
            onClick={handleFormatToggle}
            title={isMd ? '切换为 TXT' : '切换为 MD'}
          >
            {isMd ? 'MD' : 'TXT'}
          </button>

          <div className="topbar-divider" />

          <TopBarAction icon={<BackIcon size={18} />} label="返回" onClick={handleBack} />

          <TopBarAction
            icon={<MagicIcon size={18} />}
            label="美化"
            onClick={handleFormatBeautify}
            disabled={!hasDraft}
          />

          <TopBarAction
            icon={<MagicIcon size={18} />}
            label="AI优化"
            loading={aiOptimizing}
            loadingLabel="AI大模型正在优化中"
            onClick={handleAiOptimize}
            disabled={!hasDraft}
          />

          <TopBarAction icon={<ClearIcon size={18} />} label="清除" onClick={() => setShowClearConfirm(true)} />

          <TopBarAction
            icon={<SaveIcon size={18} />}
            label="保存至分组"
            onClick={() => {
              if (!hasDraft) return
              setSaveSelectedGroupId('__new__')
              setSaveNewGroupName('新分组')
              setShowSaveDialog(true)
            }}
            disabled={!hasDraft}
          />

          <TopBarAction
            icon={<ImportIcon size={18} />}
            label="框架"
            onClick={() => setShowFrameworkDialog(true)}
          />

          <TopBarAction icon={<TemplateIcon size={18} />} label="模板" onClick={handleOpenTemplateDialog} />
        </div>

        <div className="topbar-spacer" />
        <div className="topbar-controls">
          {isMd && (
            <>
              <button
                type="button"
                className={`topbar-mode-toggle ${mdEditMode ? 'topbar-mode-toggle--active' : ''}`}
                onClick={() => setMdEditMode(true)}
                title="Markdown 编辑模式"
              >
                <EditIcon size={18} />
              </button>
              <button
                type="button"
                className={`topbar-mode-toggle ${!mdEditMode ? 'topbar-mode-toggle--active' : ''}`}
                onClick={() => setMdEditMode(false)}
                title="Markdown 预览模式"
              >
                <ViewIcon size={18} />
              </button>
            </>
          )}

          <TopBarTodayTasks />

          <span
            className={`topbar-timer-label ${timerPaused ? 'topbar-timer-label--paused' : ''}`}
            onDoubleClick={toggleTimerPause}
            title={timerPaused ? '双击继续计时' : '双击暂停计时'}
          >
            {formatSessionTime(elapsedSeconds)}
          </span>

          <button
            type="button"
            className={`topbar-pin-toggle ${isPinned ? 'topbar-pin-toggle--active' : ''}`}
            onClick={handlePin}
            title={isPinned ? '取消置顶' : '窗口置顶'}
          >
            <PinIcon size={18} filled={isPinned} className="topbar-pin-icon" />
          </button>
          <button
            type="button"
            className={`topbar-mini-toggle ${isMiniaturized ? 'topbar-mini-toggle--active' : ''}`}
            onClick={handleMinimize}
            title="迷你模式"
          >
            <MinimizeIcon size={18} />
          </button>
        </div>
      </div>

      {showClearConfirm && (
        <div className="topbar-dialog-overlay" onClick={() => setShowClearConfirm(false)}>
          <div className="topbar-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 className="topbar-dialog-title">确认清除</h3>
            <p className="topbar-dialog-message">确认清除当前草稿？</p>
            <div className="topbar-dialog-actions">
              <CrayonButton variant="secondary" size="md" onClick={() => setShowClearConfirm(false)}>
                取消
              </CrayonButton>
              <CrayonButton variant="primary" size="md" onClick={handleClearConfirm}>
                确认
              </CrayonButton>
            </div>
          </div>
        </div>
      )}

      {showSaveDialog && (
        <div className="topbar-dialog-overlay" onClick={() => setShowSaveDialog(false)}>
          <div className="topbar-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 className="topbar-dialog-title">保存至分组</h3>
            <div className="topbar-dialog-groups">
              {promptGroups.map((group) => (
                <label key={group.id} className="topbar-dialog-radio">
                  <input
                    type="radio"
                    name="save-group-select"
                    value={group.id}
                    checked={saveSelectedGroupId === group.id}
                    onChange={() => setSaveSelectedGroupId(group.id)}
                  />
                  <span className="topbar-dialog-radio-label">{group.name}</span>
                </label>
              ))}
              <label className="topbar-dialog-radio">
                <input
                  type="radio"
                  name="save-group-select"
                  value="__new__"
                  checked={saveSelectedGroupId === '__new__'}
                  onChange={() => setSaveSelectedGroupId('__new__')}
                />
                <span className="topbar-dialog-radio-label">新建分组</span>
              </label>
              {saveSelectedGroupId === '__new__' && (
                <div className="topbar-dialog-new-group">
                  <CrayonInput
                    value={saveNewGroupName}
                    onChange={(e) => setSaveNewGroupName(e.target.value)}
                    placeholder="分组名称"
                  />
                </div>
              )}
            </div>
            <div className="topbar-dialog-actions">
              <CrayonButton variant="secondary" size="md" onClick={() => setShowSaveDialog(false)}>
                取消
              </CrayonButton>
              <CrayonButton variant="primary" size="md" onClick={handleSaveConfirm}>
                确认
              </CrayonButton>
            </div>
          </div>
        </div>
      )}

      {showTemplateDialog && (
        <div className="topbar-dialog-overlay" onClick={() => setShowTemplateDialog(false)}>
          <div className="topbar-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 className="topbar-dialog-title">选择模板</h3>
            <div className="topbar-dialog-groups topbar-dialog-templates">
              {templates.length === 0 ? (
                <div className="topbar-popup-empty">暂无模板</div>
              ) : (
                templates.map((t) => (
                  <label key={t.id} className="topbar-dialog-checkbox">
                    <input
                      type="checkbox"
                      value={t.id}
                      checked={selectedTemplateIds.includes(t.id)}
                      onChange={() => handleToggleTemplate(t.id)}
                    />
                    <span className="topbar-dialog-radio-label">{t.name}</span>
                  </label>
                ))
              )}
            </div>
            <div className="topbar-dialog-actions">
              <CrayonButton variant="secondary" size="md" onClick={() => setShowTemplateDialog(false)}>
                取消
              </CrayonButton>
              <CrayonButton variant="primary" size="md" onClick={handleTemplateConfirm}>
                确认插入
              </CrayonButton>
            </div>
          </div>
        </div>
      )}

      {showFrameworkDialog && (
        <FrameworkDialog
          onInsert={(text) => {
            setDraftContent((prev) => prev + (prev ? '\n' : '') + text)
            setShowFrameworkDialog(false)
            showNotify('success', '框架模板已插入')
          }}
          onClose={() => setShowFrameworkDialog(false)}
        />
      )}

      <CrayonNotification
        type={notification.type}
        message={notification.message}
        visible={notification.visible}
        onClose={() => setNotification((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  )
}
