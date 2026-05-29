import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { EditorPanel } from './EditorPanel'
import { BottomBar } from './BottomBar'

export function AppLayout() {
  return (
    <div className="app-layout">
      <div className="app-layout-sidebar">
        <Sidebar />
      </div>
      <div className="app-layout-main">
        <div className="app-layout-topbar">
          <TopBar />
        </div>
        <div className="app-layout-editor">
          <EditorPanel />
        </div>
        <div className="app-layout-bottombar">
          <BottomBar />
        </div>
      </div>
    </div>
  )
}
