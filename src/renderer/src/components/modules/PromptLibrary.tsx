import { useState, useCallback } from 'react'
import { useApp } from '../../contexts/AppContext'
import {
  ChevronRightIcon,
  ChevronDownIcon,
  FolderIcon,
  FileIcon,
  TrashIcon,
  PlusIcon
} from '../icons'
import { CrayonButton } from '../crayon'
import { PromptFileViewer } from './PromptFileViewer'
import './PromptLibrary.css'

export function PromptLibrary() {
  const { promptGroups, addGroup, removeGroup } = useApp()
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [showNewGroup, setShowNewGroup] = useState(false)
  const [newGroupName, setNewGroupName] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [viewingFile, setViewingFile] = useState<{
    groupId: string
    fileId: string
  } | null>(null)

  const toggleGroup = useCallback((groupId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      return next
    })
  }, [])

  const handleAddGroup = useCallback(() => {
    if (!newGroupName.trim()) return
    const groupId = addGroup(newGroupName.trim())
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      next.add(groupId)
      return next
    })
    setNewGroupName('')
    setShowNewGroup(false)
  }, [newGroupName, addGroup])

  const handleNewGroupKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') handleAddGroup()
      else if (e.key === 'Escape') {
        setShowNewGroup(false)
        setNewGroupName('')
      }
    },
    [handleAddGroup]
  )

  const handleDeleteGroup = useCallback(
    (groupId: string) => {
      removeGroup(groupId)
      setConfirmDelete(null)
    },
    [removeGroup]
  )

  const handleFileClick = useCallback((groupId: string, fileId: string) => {
    setViewingFile({ groupId, fileId })
  }, [])

  const handleCloseViewer = useCallback(() => {
    setViewingFile(null)
  }, [])

  return (
    <div className="prompt-library">
      <div className="prompt-library-header">
        <span className="prompt-library-title">提示词库</span>
        <button
          className="prompt-library-add-btn"
          onClick={() => setShowNewGroup(true)}
        >
          <PlusIcon size={14} />
        </button>
      </div>

      {showNewGroup && (
        <div className="prompt-library-new-group">
          <input
            autoFocus
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            onKeyDown={handleNewGroupKeyDown}
            onBlur={() => {
              if (!newGroupName.trim()) {
                setShowNewGroup(false)
                setNewGroupName('')
                return
              }
              handleAddGroup()
            }}
            placeholder="分组名称..."
          />
        </div>
      )}

      <div className="prompt-library-list">
        {promptGroups.map((group) => {
          const isExpanded = expandedGroups.has(group.id)
          return (
            <div key={group.id} className="prompt-library-group">
              <div
                className="prompt-library-group-header"
                onClick={() => toggleGroup(group.id)}
              >
                <span className="prompt-library-group-arrow">
                  {isExpanded ? (
                    <ChevronDownIcon size={14} />
                  ) : (
                    <ChevronRightIcon size={14} />
                  )}
                </span>
                <span className="prompt-library-group-folder">
                  <FolderIcon size={16} />
                </span>
                <span className="prompt-library-group-name">{group.name}</span>
                <span className="prompt-library-group-count">
                  {group.files.length}
                </span>
                <span
                  className="prompt-library-group-trash"
                  onClick={(e) => {
                    e.stopPropagation()
                    setConfirmDelete(group.id)
                  }}
                >
                  <TrashIcon size={14} />
                </span>
              </div>

              {isExpanded && (
                <div className="prompt-library-files">
                  {group.files.map((file) => (
                    <div
                      key={file.id}
                      className="prompt-library-file"
                      onClick={() => handleFileClick(group.id, file.id)}
                    >
                      <span className="prompt-library-file-icon">
                        <FileIcon size={14} />
                      </span>
                      <span className="prompt-library-file-name">
                        {file.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {confirmDelete && (
        <div
          className="prompt-library-confirm-overlay"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="prompt-library-confirm-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="prompt-library-confirm-text">
              确定删除此分组及其所有文件？
            </div>
            <div className="prompt-library-confirm-actions">
              <CrayonButton variant="secondary" size="sm" onClick={() => setConfirmDelete(null)}>
                取消
              </CrayonButton>
              <CrayonButton variant="primary" size="sm" onClick={() => handleDeleteGroup(confirmDelete)}>
                删除
              </CrayonButton>
            </div>
          </div>
        </div>
      )}

      {viewingFile && (
        <PromptFileViewer
          groupId={viewingFile.groupId}
          fileId={viewingFile.fileId}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  )
}
