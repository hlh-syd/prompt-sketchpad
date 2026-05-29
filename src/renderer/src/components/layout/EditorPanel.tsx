import { useApp } from '../../contexts/AppContext'
import { TextEditor } from '../editor/TextEditor'
import { ImportPromptPack } from '../modules/ImportPromptPack'
import { UserSettings } from '../modules/UserSettings'
import { WorkModule } from '../modules/WorkModule'
import { ClipboardModule } from '../modules/ClipboardModule'

export function EditorPanel() {
  const { editorMode } = useApp()

  if (editorMode === 'edit') {
    return (
      <div className="editor-panel">
        <TextEditor />
      </div>
    )
  }

  if (editorMode === 'import') {
    return (
      <div className="editor-panel">
        <ImportPromptPack />
      </div>
    )
  }

  if (editorMode === 'user') {
    return (
      <div className="editor-panel">
        <UserSettings />
      </div>
    )
  }

  if (editorMode === 'work') {
    return (
      <div className="editor-panel">
        <WorkModule />
      </div>
    )
  }

  if (editorMode === 'clipboard') {
    return (
      <div className="editor-panel">
        <ClipboardModule />
      </div>
    )
  }

  return (
    <div className="editor-panel">
      <TextEditor />
    </div>
  )
}
