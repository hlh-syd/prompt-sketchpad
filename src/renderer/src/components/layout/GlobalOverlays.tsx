import { useApp } from '../../contexts/AppContext'
import { DiffComparison } from '../modules/DiffComparison'

/** 全局浮层：缩小态下仍保留 AI 对比等 */
export function GlobalOverlays() {
  const {
    draftContent,
    optimizedContent,
    showDiffComparison,
    closeDiffComparison,
    applyOptimizedContent
  } = useApp()

  if (!showDiffComparison) return null

  return (
    <DiffComparison
      original={draftContent}
      optimized={optimizedContent}
      onApply={applyOptimizedContent}
      onClose={closeDiffComparison}
    />
  )
}
