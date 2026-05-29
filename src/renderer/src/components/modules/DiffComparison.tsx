import { useState, useCallback } from 'react'
import { CrayonButton } from '../crayon/CrayonButton'
import { CloseIcon } from '../icons'

interface DiffComparisonProps {
  original: string
  optimized: string
  onApply: (content: string) => void
  onClose: () => void
}

function computeDiff(original: string, optimized: string) {
  const origLines = original.split('\n')
  const optLines = optimized.split('\n')
  const maxLen = Math.max(origLines.length, optLines.length)
  const left: { text: string; type: 'same' | 'removed' }[] = []
  const right: { text: string; type: 'same' | 'added' }[] = []

  for (let i = 0; i < maxLen; i++) {
    const o = origLines[i]
    const n = optLines[i]
    if (o === n) {
      left.push({ text: o ?? '', type: 'same' })
      right.push({ text: n ?? '', type: 'same' })
    } else {
      if (o !== undefined) left.push({ text: o, type: 'removed' })
      if (n !== undefined) right.push({ text: n, type: 'added' })
    }
  }

  return { left, right }
}

export function DiffComparison({ original, optimized, onApply, onClose }: DiffComparisonProps) {
  const [editMode, setEditMode] = useState(false)
  const [editText, setEditText] = useState(optimized)

  const { left, right } = computeDiff(original, optimized)

  const handleApplyAll = useCallback(() => {
    onApply(optimized)
    onClose()
  }, [optimized, onApply, onClose])

  const handleEditApply = useCallback(() => {
    onApply(editText)
    onClose()
  }, [editText, onApply, onClose])

  const handleEnterEditMode = useCallback(() => {
    setEditText(optimized)
    setEditMode(true)
  }, [optimized])

  return (
    <div className="diff-overlay" onClick={onClose}>
      <div className="diff-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="diff-header">
          <h3 className="diff-title">内容对比</h3>
          <button className="diff-close-btn" onClick={onClose}>
            <CloseIcon size={16} />
          </button>
        </div>

        {!editMode ? (
          <div className="diff-body">
            <div className="diff-panel">
              <div className="diff-panel-label">原始版本</div>
              <div className="diff-lines">
                {left.map((line, i) => (
                  <div key={i} className={`diff-line diff-line-${line.type}`}>
                    <span className="diff-line-num">{i + 1}</span>
                    <span className="diff-line-text">{line.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="diff-panel">
              <div className="diff-panel-label">优化版本</div>
              <div className="diff-lines">
                {right.map((line, i) => (
                  <div key={i} className={`diff-line diff-line-${line.type}`}>
                    <span className="diff-line-num">{i + 1}</span>
                    <span className="diff-line-text">{line.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="diff-edit-body">
            <textarea
              className="diff-edit-textarea"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              spellCheck={false}
            />
          </div>
        )}

        <div className="diff-actions">
          {!editMode ? (
            <>
              <CrayonButton variant="primary" size="md" onClick={handleApplyAll}>
                一键应用
              </CrayonButton>
              <CrayonButton variant="secondary" size="md" onClick={handleEnterEditMode}>
                编辑后应用
              </CrayonButton>
            </>
          ) : (
            <>
              <CrayonButton variant="primary" size="md" onClick={handleEditApply}>
                应用修改
              </CrayonButton>
              <CrayonButton variant="secondary" size="md" onClick={() => setEditMode(false)}>
                返回对比
              </CrayonButton>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
