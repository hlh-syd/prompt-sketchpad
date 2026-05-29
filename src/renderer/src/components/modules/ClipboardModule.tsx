import { useState, useCallback } from 'react'
import { useApp } from '../../contexts/AppContext'
import { TrashIcon, ClipboardIcon } from '../icons'
import type { ClipboardItem } from '../../types'
import './ClipboardModule.css'

function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days === 1) return '昨天'
  if (days < 7) return `${days}天前`
  return new Date(timestamp).toLocaleDateString('zh-CN')
}

function truncateText(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text
  return text.substring(0, maxLen) + '...'
}

export function ClipboardModule() {
  const { clipboardHistory, addToClipboard, removeFromClipboard } = useApp()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopyItem = useCallback(
    async (item: ClipboardItem) => {
      try {
        await navigator.clipboard.writeText(item.content)
        setCopiedId(item.id)
        setTimeout(() => setCopiedId(null), 1500)
      } catch {
        const textarea = document.createElement('textarea')
        textarea.value = item.content
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
        setCopiedId(item.id)
        setTimeout(() => setCopiedId(null), 1500)
      }
    },
    []
  )

  const handleDeleteItem = useCallback(
    (id: string) => {
      removeFromClipboard(id)
    },
    [removeFromClipboard]
  )

  const latestItem = clipboardHistory.length > 0 ? clipboardHistory[0] : null
  const historyItems = clipboardHistory.length > 1 ? clipboardHistory.slice(1) : []

  return (
    <div className="clipboard-module">
      <div className="clipboard-section">
        <h3 className="clipboard-section-title">最新复制</h3>
        {latestItem ? (
          <div className="clipboard-latest-card" onClick={() => handleCopyItem(latestItem)}>
            <div className="paper-texture" style={{ position: 'relative' }}>
              <div className="clipboard-latest-content">
                {latestItem.content}
              </div>
            </div>
            <div className="clipboard-latest-meta">
              <span className="clipboard-type-badge">{latestItem.type === 'copy' ? '复制' : '剪切'}</span>
              <span className="clipboard-timestamp">{formatRelativeTime(latestItem.timestamp)}</span>
              <span className="clipboard-copy-hint">点击复制</span>
            </div>
          </div>
        ) : (
          <div className="clipboard-empty">
            <div className="clipboard-empty-icon">
              <ClipboardIcon size={40} />
            </div>
            <p>暂无剪贴板记录</p>
          </div>
        )}
      </div>

      {historyItems.length > 0 && (
        <div className="clipboard-section">
          <h3 className="clipboard-section-title">历史记录</h3>
          <div className="clipboard-history-list">
            {historyItems.map((item) => (
              <div
                key={item.id}
                className="clipboard-history-item"
                onClick={() => handleCopyItem(item)}
              >
                <div className="clipboard-history-item-content">
                  <div className="clipboard-history-item-text">
                    {truncateText(item.content, 100)}
                  </div>
                  <div className="clipboard-history-item-meta">
                    <span className="clipboard-type-badge">{item.type === 'copy' ? '复制' : '剪切'}</span>
                    <span className="clipboard-timestamp">{formatRelativeTime(item.timestamp)}</span>
                  </div>
                </div>
                <div className="clipboard-history-item-actions">
                  <button
                    className="clipboard-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteItem(item.id)
                    }}
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {copiedId && (
        <div className="clipboard-copied-toast">已复制到剪贴板</div>
      )}
    </div>
  )
}
