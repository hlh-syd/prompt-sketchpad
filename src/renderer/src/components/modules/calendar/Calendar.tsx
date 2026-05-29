import { useState, useMemo } from 'react'
import { useApp } from '@renderer/contexts/AppContext'
import { CrayonTooltip } from '@renderer/components/crayon/CrayonTooltip'
import { ChevronDownIcon, ChevronRightIcon } from '@renderer/components/icons'
import { EventEditor } from './EventEditor'
import type { CalendarView } from '@renderer/types'
import { formatDateStr, getTodayStr, addDays } from '@renderer/utils/dateLocal'
import './calendar.css'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

function getMonthGrid(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1)
  let startDow = firstDay.getDay()
  if (startDow === 0) startDow = 7
  startDow -= 1
  const startDate = new Date(year, month, 1 - startDow)
  const days: Date[] = []
  for (let i = 0; i < 42; i++) {
    days.push(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i))
  }
  return days
}

function getWeekDates(d: Date): Date[] {
  const dow = d.getDay()
  const mondayOffset = dow === 0 ? -6 : 1 - dow
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() + mondayOffset)
  return Array.from({ length: 7 }, (_, i) => {
    return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
  })
}

function isPastDate(dateStr: string, todayStr: string): boolean {
  return dateStr < todayStr
}

function formatWeekRangeLabel(dates: Date[]): string {
  const start = dates[0]
  const end = dates[6]
  if (start.getMonth() === end.getMonth()) {
    return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 - ${end.getDate()}日`
  }
  return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`
}

export function Calendar() {
  const { calendarEvents, lastToggledItemIndex, taskToggleAnimationTick } = useApp()
  const todayStr = getTodayStr()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<CalendarView>('month')
  const [editingDate, setEditingDate] = useState<string | null>(null)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthGrid = useMemo(() => getMonthGrid(year, month), [year, month])
  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate])

  const headerLabel =
    view === 'month' ? `${year}年${month + 1}月` : formatWeekRangeLabel(weekDates)

  function navigate(delta: number) {
    if (view === 'week') {
      setCurrentDate((d) => addDays(d, delta * 7))
    } else {
      setCurrentDate(new Date(year, month + delta, 1))
    }
  }

  function toggleView() {
    setView((v) => (v === 'month' ? 'week' : 'month'))
  }

  function getEventStats(dateStr: string) {
    const ev = calendarEvents.find((e) => e.date === dateStr)
    if (!ev || ev.items.length === 0) return { red: 0, green: 0, items: [] as typeof ev.items }
    const red = ev.items.filter((i) => !i.completed).length
    const green = ev.items.filter((i) => i.completed).length
    return { red, green, items: ev.items }
  }

  function buildItemsTooltip(items: { text: string; completed: boolean }[]): string {
    if (items.length === 0) return '暂无事项'
    return items.map((item, i) => `${i + 1}. ${item.text}${item.completed ? '（已完成）' : ''}`).join('\n')
  }

  const animKey = `${taskToggleAnimationTick}-${lastToggledItemIndex}`

  function renderMonthView() {
    return (
      <div className="calendar-grid">
        {WEEKDAYS.map((d) => (
          <div key={d} className="calendar-weekday-header">
            {d}
          </div>
        ))}
        {monthGrid.map((date, idx) => {
          const dateStr = formatDateStr(date)
          const isOtherMonth = date.getMonth() !== month
          const isToday = dateStr === todayStr
          const past = isPastDate(dateStr, todayStr)
          const stats = getEventStats(dateStr)
          const hasEvents = stats.red > 0 || stats.green > 0
          const isTodayToggle = dateStr === todayStr

          return (
            <div
              key={idx}
              className={[
                'calendar-cell',
                isOtherMonth ? 'calendar-cell-other-month' : '',
                isToday ? 'calendar-cell-today' : '',
                past ? 'calendar-cell-past' : ''
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => setEditingDate(dateStr)}
            >
              <span className="calendar-date-number">{date.getDate()}</span>
              {hasEvents && (
                <CrayonTooltip content={buildItemsTooltip(stats.items)} position="bottom">
                  <div className="calendar-event-counts">
                    {stats.red > 0 && (
                      <span
                        key={`r-${dateStr}-${animKey}`}
                        className={[
                          'calendar-count-red',
                          isTodayToggle && lastToggledItemIndex === 0 ? 'count-animate-shrink' : 'count-animate-pop'
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {stats.red}
                      </span>
                    )}
                    {stats.green > 0 && (
                      <span
                        key={`g-${dateStr}-${animKey}`}
                        className={[
                          'calendar-count-green',
                          isTodayToggle && lastToggledItemIndex === 0 ? 'count-animate-enter' : 'count-animate-pop'
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {stats.green}
                      </span>
                    )}
                  </div>
                </CrayonTooltip>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  function renderWeekView() {
    return (
      <div className="calendar-week-row">
        {weekDates.map((date) => {
          const dateStr = formatDateStr(date)
          const isToday = dateStr === todayStr
          const past = isPastDate(dateStr, todayStr)
          const ev = calendarEvents.find((e) => e.date === dateStr)
          const items = ev?.items ?? []

          return (
            <div
              key={dateStr}
              className={[
                'calendar-week-cell',
                isToday ? 'calendar-week-cell-today' : '',
                past ? 'calendar-week-cell-past' : ''
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => setEditingDate(dateStr)}
            >
              <div className="calendar-week-date">
                {date.getMonth() + 1}/{date.getDate()}
              </div>
              {items.map((item) => (
                <div
                  key={item.id}
                  className={[
                    'calendar-week-event',
                    item.completed ? 'calendar-week-event-completed' : '',
                    past && !item.completed ? 'calendar-week-event-past' : ''
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {item.text.length > 6 ? item.text.slice(0, 6) + '...' : item.text}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button type="button" className="calendar-nav-btn" onClick={() => navigate(-1)}>
          <ChevronRightIcon size={14} style={{ transform: 'rotate(180deg)' }} />
        </button>
        <span className="calendar-title">{headerLabel}</span>
        <button type="button" className="calendar-nav-btn" onClick={() => navigate(1)}>
          <ChevronRightIcon size={14} />
        </button>
      </div>

      {view === 'month' ? renderMonthView() : renderWeekView()}

      <div
        className="calendar-collapse-bar"
        onClick={toggleView}
        title={view === 'month' ? '折叠为周视图' : '展开为月视图'}
      >
        {view === 'month' ? (
          <ChevronDownIcon size={14} style={{ transform: 'rotate(180deg)' }} />
        ) : (
          <ChevronDownIcon size={14} />
        )}
      </div>

      {editingDate && <EventEditor date={editingDate} onClose={() => setEditingDate(null)} />}
    </div>
  )
}
