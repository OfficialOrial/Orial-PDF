import { ThemeProvider } from "@/contexts/theme-context"
import { CompactProvider } from "@/contexts/compact-context"
import { AppShell } from "@/components/app-shell"
import { useSplashScreen } from "@/hooks/use-splash-screen"

function App() {
  useSplashScreen()
  return (
    <ThemeProvider>
      <CompactProvider>
        <AppShell />
      </CompactProvider>
    </ThemeProvider>
  )
}

export default App
