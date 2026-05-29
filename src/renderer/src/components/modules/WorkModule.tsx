import { Calendar } from './calendar/Calendar'
import { TodayTasks } from './calendar/TodayTasks'

export function WorkModule() {
  return (
    <div className="work-module">
      <Calendar />
      <TodayTasks />
    </div>
  )
}
