import { useState } from 'react'
import { useApp } from '../../contexts/AppContext'
import { CrayonInput } from '../crayon/CrayonInput'
import { CrayonButton } from '../crayon/CrayonButton'
import { TrashIcon } from '../icons'
import './TemplateModule.css'

export function TemplateModule() {
  const { templates, addTemplate, removeTemplate, setDraftContent } = useApp()
  const [name, setName] = useState('')
  const [content, setContent] = useState('')

  const handleConfirm = () => {
    if (!name.trim() || !content.trim()) return
    addTemplate(name.trim(), content.trim())
    setName('')
    setContent('')
  }

  const handleCancel = () => {
    setName('')
    setContent('')
  }

  const handleInsert = (templateContent: string) => {
    setDraftContent((prev) => prev + templateContent)
  }

  const preview = (text: string) => {
    if (text.length <= 50) return text
    return text.slice(0, 50) + '...'
  }

  return (
    <div className="template-module">
      <div className="template-module-list">
        {templates.length === 0 && (
          <div className="template-module-empty">暂无模板</div>
        )}
        {templates.map((t) => (
          <div
            key={t.id}
            className="template-module-item"
            onClick={() => handleInsert(t.content)}
          >
            <div className="template-module-item-info">
              <div className="template-module-item-name">{t.name}</div>
              <div className="template-module-item-preview">{preview(t.content)}</div>
            </div>
            <button
              className="template-module-item-delete"
              onClick={(e) => {
                e.stopPropagation()
                removeTemplate(t.id)
              }}
            >
              <TrashIcon size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="template-module-form">
        <CrayonInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="模板名称"
        />
        <textarea
          className="template-module-textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="模板内容"
          rows={3}
        />
        <div className="template-module-form-actions">
          <CrayonButton variant="primary" size="sm" onClick={handleConfirm}>
            确认
          </CrayonButton>
          <CrayonButton variant="ghost" size="sm" onClick={handleCancel}>
            取消
          </CrayonButton>
        </div>
      </div>
    </div>
  )
}
