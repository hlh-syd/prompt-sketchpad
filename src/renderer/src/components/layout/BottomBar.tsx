import { useApp } from '../../contexts/AppContext'

export function BottomBar() {
  const { draftContent } = useApp()

  const charCount = draftContent.length
  const lineCount = draftContent ? draftContent.split('\n').length : 0

  return (
    <div className="bottombar">
      <span className="bottombar-stats">
        字数：<span className="bottombar-stat-num">{charCount}</span>　行数：<span className="bottombar-stat-num">{lineCount}</span>
      </span>
    </div>
  )
}
