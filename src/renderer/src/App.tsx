import { ThemeProvider } from './contexts/ThemeContext'
import { AppProvider, useApp } from './contexts/AppContext'
import { AppLayout } from './components/layout/AppLayout'
import { MiniaturizeView } from './components/miniaturize/MiniaturizeView'
import { GlobalOverlays } from './components/layout/GlobalOverlays'
import './components/layout/layout.css'

function AppContent(): JSX.Element {
  const { isMiniaturized } = useApp()
  return (
    <>
      {isMiniaturized ? <MiniaturizeView /> : <AppLayout />}
      <GlobalOverlays />
    </>
  )
}

function App(): JSX.Element {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  )
}

export default App
