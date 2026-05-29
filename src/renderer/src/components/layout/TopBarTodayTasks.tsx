import { useMemo } from 'react'
import { useApp } from '../../contexts/AppContext'
import { CrayonTooltip } from '../crayon/CrayonTooltip'
import { getTodayStr } from '../../utils/dateLocal'

export function TopBarTodayTasks() {
  const { todayTaskStats, calendarEvents, taskToggleAnimationTick, lastToggledItemIndex } =
    useApp()

  const todayStr = getTodayStr()
  const todayEvent = useMemo(
    () => calendarEvents.find((e) => e.date === todayStr),
    [calendarEvents, todayStr]
  )

  const tooltipContent = useMemo(() => {
    if (!todayEvent || todayEvent.items.length === 0) {
      return '今日暂无事项'
    }
    return todayEvent.items
      .map((item, i) => `${i + 1}. ${item.text}${item.completed ? '（已完成）' : ''}`)
      .join('\n')
  }, [todayEvent])

  const { red, green } = todayTaskStats
  if (red === 0 && green === 0) {
    return (
      <CrayonTooltip content={tooltipContent} position="bottom">
        <div className="topbar-today-tasks topbar-today-tasks--empty" title="今日事项">
          <span className="topbar-today-label">今日</span>
        </div>
      </CrayonTooltip>
    )
  }

  const animKey = `${taskToggleAnimationTick}-${lastToggledItemIndex}`

  return (
    <CrayonTooltip content={tooltipContent} position="bottom">
      <div className="topbar-today-tasks" title="今日事项">
        {red > 0 && (
          <span
            key={`red-${animKey}`}
            className={`topbar-today-count-red ${lastToggledItemIndex === 0 ? 'count-animate-shrink' : 'count-animate-pop'}`}
          >
            {red}
          </span>
        )}
        {green > 0 && (
          <span
            key={`green-${animKey}`}
            className={`topbar-today-count-green ${lastToggledItemIndex === 0 ? 'count-animate-enter' : 'count-animate-pop'}`}
          >
            {green}
          </span>
        )}
      </div>
    </CrayonTooltip>
  )
}
