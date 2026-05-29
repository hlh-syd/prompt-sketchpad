import { useState, useCallback } from 'react'
import JSZip from 'jszip'
import { CrayonButton } from '../crayon/CrayonButton'
import { CrayonInput } from '../crayon/CrayonInput'
import { CrayonNotification } from '../crayon/CrayonNotification'
import { ImportIcon } from '../icons'
import { useApp } from '../../contexts/AppContext'
import { generateId } from '../../utils/id'
import type { PromptGroup, PromptFile, FileFormat } from '../../types'
import './ImportPromptPack.css'

interface NotificationState {
  visible: boolean
  type: 'success' | 'error'
  message: string
}

interface GroupDialogState {
  open: boolean
  filePath: string
  content: string
  fileName: string
  format: FileFormat
}

export function ImportPromptPack() {
  const { promptGroups, setPromptGroups, setActiveModule } = useApp()
  const [notification, setNotification] = useState<NotificationState>({
    visible: false,
    type: 'success',
    message: ''
  })
  const [groupDialog, setGroupDialog] = useState<GroupDialogState>({
    open: false,
    filePath: '',
    content: '',
    fileName: '',
    format: 'txt'
  })
  const [selectedGroupId, setSelectedGroupId] = useState<string>('__new__')
  const [newGroupName, setNewGroupName] = useState('新分组')

  const showNotification = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({ visible: true, type, message })
  }, [])

  const handleImportClick = useCallback(async () => {
    try {
      const filePath = await window.api.openImportFile()
      if (!filePath) return

      const ext = filePath.split('.').pop()?.toLowerCase()

      if (ext === 'txt' || ext === 'md') {
        const content = await window.api.readFile(filePath)
        const fileName = filePath.split(/[/\\]/).pop()?.replace(/\.(txt|md)$/i, '') || '未命名'
        const format: FileFormat = ext === 'md' ? 'md' : 'txt'

        setGroupDialog({
          open: true,
          filePath,
          content,
          fileName,
          format
        })
        setSelectedGroupId('__new__')
        setNewGroupName('新分组')
      } else if (ext === 'zip') {
        await handleZipImport(filePath)
      } else {
        showNotification('error', '不支持的文件格式')
      }
    } catch (err) {
      showNotification('error', `导入失败: ${err instanceof Error ? err.message : String(err)}`)
    }
  }, [showNotification])

  const handleZipImport = useCallback(async (filePath: string) => {
    try {
      const arrayBuffer = await window.api.readZip(filePath)
      const zip = await JSZip.loadAsync(arrayBuffer)

      const zipFileName = filePath.split(/[/\\]/).pop()?.replace(/\.zip$/i, '') || '导入分组'

      const entries: { path: string; name: string; format: FileFormat }[] = []

      zip.forEach((relativePath, zipEntry) => {
        if (zipEntry.dir) return
        const ext = relativePath.split('.').pop()?.toLowerCase()
        if (ext !== 'txt' && ext !== 'md') return

        const parts = relativePath.split('/')
        if (parts.length < 2) return

        const fileName = parts[parts.length - 1].replace(/\.(txt|md)$/i, '')
        const format: FileFormat = ext === 'md' ? 'md' : 'txt'
        entries.push({ path: relativePath, name: fileName, format })
      })

      if (entries.length === 0) {
        showNotification('error', 'ZIP 文件中没有找到有效的提示词文件')
        return
      }

      const files: PromptFile[] = []
      for (const entry of entries) {
        const content = await zip.file(entry.path)?.async('string')
        if (content !== undefined) {
          const now = Date.now()
          files.push({
            id: generateId(),
            name: entry.name,
            content,
            format: entry.format,
            createdAt: now,
            updatedAt: now
          })
        }
      }

      const newGroup: PromptGroup = {
        id: generateId(),
        name: zipFileName,
        files,
        createdAt: Date.now()
      }

      setPromptGroups((prev) => [...prev, newGroup])
      setActiveModule('prompts')
      showNotification('success', '导入成功')
    } catch (err) {
      showNotification('error', `ZIP 导入失败: ${err instanceof Error ? err.message : String(err)}`)
    }
  }, [setPromptGroups, setActiveModule, showNotification])

  const handleDialogConfirm = useCallback(() => {
    const { content, fileName, format } = groupDialog

    const now = Date.now()
    const newFile: PromptFile = {
      id: generateId(),
      name: fileName,
      content,
      format,
      createdAt: now,
      updatedAt: now
    }

    if (selectedGroupId === '__new__') {
      const newGroup: PromptGroup = {
        id: generateId(),
        name: newGroupName || '新分组',
        files: [newFile],
        createdAt: now
      }
      setPromptGroups((prev) => [...prev, newGroup])
    } else {
      setPromptGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroupId ? { ...g, files: [...g.files, newFile] } : g
        )
      )
    }

    setGroupDialog({ open: false, filePath: '', content: '', fileName: '', format: 'txt' })
    setActiveModule('prompts')
    showNotification('success', '导入成功')
  }, [groupDialog, selectedGroupId, newGroupName, setPromptGroups, setActiveModule, showNotification])

  const handleDialogCancel = useCallback(() => {
    setGroupDialog({ open: false, filePath: '', content: '', fileName: '', format: 'txt' })
  }, [])

  return (
    <div className="import-prompt-pack">
      <div className="import-prompt-pack-content">
        <ImportIcon size={48} className="import-prompt-pack-icon" />
        <h2 className="import-prompt-pack-title">导入提示词</h2>
        <p className="import-prompt-pack-desc">
          选择 .txt、.md 或 .zip 文件导入到提示词库
        </p>
        <CrayonButton variant="primary" size="lg" onClick={handleImportClick}>
          选择文件导入
        </CrayonButton>
      </div>

      {groupDialog.open && (
        <div className="import-dialog-overlay" onClick={handleDialogCancel}>
          <div className="import-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 className="import-dialog-title">保存至分组</h3>
            <div className="import-dialog-groups">
              {promptGroups.map((group) => (
                <label key={group.id} className="import-dialog-radio">
                  <input
                    type="radio"
                    name="group-select"
                    value={group.id}
                    checked={selectedGroupId === group.id}
                    onChange={() => setSelectedGroupId(group.id)}
                  />
                  <span className="import-dialog-radio-label">{group.name}</span>
                </label>
              ))}
              <label className="import-dialog-radio">
                <input
                  type="radio"
                  name="group-select"
                  value="__new__"
                  checked={selectedGroupId === '__new__'}
                  onChange={() => setSelectedGroupId('__new__')}
                />
                <span className="import-dialog-radio-label">新建分组</span>
              </label>
              {selectedGroupId === '__new__' && (
                <div className="import-dialog-new-group">
                  <CrayonInput
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="分组名称"
                  />
                </div>
              )}
            </div>
            <div className="import-dialog-actions">
              <CrayonButton variant="secondary" size="md" onClick={handleDialogCancel}>
                取消
              </CrayonButton>
              <CrayonButton variant="primary" size="md" onClick={handleDialogConfirm}>
                确认
              </CrayonButton>
            </div>
          </div>
        </div>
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
