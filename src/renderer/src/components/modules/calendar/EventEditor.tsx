import { useState, useEffect } from 'react'
import { useApp } from '@renderer/contexts/AppContext'
import { CrayonButton } from '@renderer/components/crayon/CrayonButton'
import { generateId } from '@renderer/utils/id'
import type { CalendarEvent, CalendarItem } from '@renderer/types'

interface EventEditorProps {
  date: string
  onClose: () => void
}

const MAX_ITEMS = 5
const MAX_CHARS = 20

function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-')
  return `${y}年${parseInt(m)}月${parseInt(d)}日`
}

export function EventEditor({ date, onClose }: EventEditorProps) {
  const { calendarEvents, setCalendarEvents } = useApp()
  const [texts, setTexts] = useState<string[]>(Array(MAX_ITEMS).fill(''))

  useEffect(() => {
    const existing = calendarEvents.find((e) => e.date === date)
    if (existing) {
      const newtexts = Array(MAX_ITEMS).fill('')
      existing.items.forEach((item, i) => {
        if (i < MAX_ITEMS) newtexts[i] = item.text
      })
      setTexts(newtexts)
    }
  }, [date, calendarEvents])

  function handleTextChange(index: number, value: string) {
    if (value.length > MAX_CHARS) return
    setTexts((prev) => {
      const next = [...prev]
      next[index] = value
      return next
    })
  }

  function handleSave() {
    const filledTexts = texts.filter((t) => t.trim() !== '')
    if (filledTexts.length === 0) {
      setCalendarEvents((prev) => prev.filter((e) => e.date !== date))
      onClose()
      return
    }

    const existing = calendarEvents.find((e) => e.date === date)
    const existingItemMap = new Map<string, CalendarItem>()
    if (existing) {
      existing.items.forEach((item) => existingItemMap.set(item.text, item))
    }

    const items: CalendarItem[] = filledTexts.map((text) => {
      const existingItem = existingItemMap.get(text)
      if (existingItem) {
        return existingItem
      }
      return { id: generateId(), text, completed: false }
    })

    setCalendarEvents((prev) => {
      const filtered = prev.filter((e) => e.date !== date)
      const newEvent: CalendarEvent = {
        id: existing?.id ?? generateId(),
        date,
        items
      }
      return [...filtered, newEvent]
    })
    onClose()
  }

  return (
    <div className="event-editor-overlay" onClick={onClose}>
      <div className="event-editor" onClick={(e) => e.stopPropagation()}>
        <div className="event-editor-title">{formatDateDisplay(date)}</div>
        <div className="event-editor-inputs">
          {texts.map((text, i) => (
            <input
              key={i}
              className="event-editor-input"
              type="text"
              value={text}
              onChange={(e) => handleTextChange(i, e.target.value)}
              placeholder={`事件 ${i + 1}`}
              maxLength={MAX_CHARS}
            />
          ))}
        </div>
        <div className="event-editor-actions">
          <CrayonButton variant="secondary" size="sm" onClick={onClose}>
            取消
          </CrayonButton>
          <CrayonButton variant="primary" size="sm" onClick={handleSave}>
            保存
          </CrayonButton>
        </div>
      </div>
    </div>
  )
}
