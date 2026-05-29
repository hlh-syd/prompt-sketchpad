import { useMemo } from 'react'
import { useApp } from '@renderer/contexts/AppContext'
import { getTodayStr } from '@renderer/utils/dateLocal'
import { CheckIcon } from '../../icons'

export function TodayTasks() {
  const { calendarEvents, toggleEventCompleted } = useApp()

  const todayItems = useMemo(() => {
    const todayStr = getTodayStr()
    const ev = calendarEvents.find((e) => e.date === todayStr)
    return ev?.items ?? []
  }, [calendarEvents])

  const todayStr = getTodayStr()

  return (
    <div className="today-tasks-container">
      <div className="today-tasks-title">今日任务</div>
      {todayItems.length === 0 ? (
        <div className="today-tasks-empty">今天还没有任务，点击日历日期添加</div>
      ) : (
        <ul className="today-tasks-list">
          {todayItems.map((item) => (
            <li key={item.id} className="today-task-item">
              <div
                className={[
                  'today-task-circle',
                  item.completed ? 'today-task-circle-completed' : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => toggleEventCompleted(todayStr, item.id)}
              >
                {item.completed && (
                  <CheckIcon size={10} className="today-task-check-icon" />
                )}
              </div>
              <span
                className={[
                  'today-task-text',
                  item.completed ? 'today-task-text-completed' : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
