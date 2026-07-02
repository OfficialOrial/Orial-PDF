import { useEffect } from "react"
import { invoke } from "@tauri-apps/api/core"

export function useSplashScreen() {
  useEffect(() => {
    let cancelled = false
    const el = document.getElementById("splash")
    const loaderText = el?.querySelector(".loader-text") as HTMLElement | null

    const hide = () => {
      if (cancelled || !el) return
      if (loaderText) loaderText.textContent = "Ready"
      setTimeout(() => {
        if (!cancelled) {
          el.classList.add("hidden")
          setTimeout(() => el.remove(), 500)
        }
      }, 300)
    }

    const waitForEngine = async () => {
      for (let i = 0; i < 20; i++) {
        if (cancelled) return
        if (loaderText) {
          const dots = ".".repeat((i % 3) + 1)
          loaderText.textContent = `Loading engine${dots}`
        }
        try {
          const ok = await invoke<boolean>("check_server_status")
          if (ok) { hide(); return }
        } catch { /* engine not ready yet */ }
        await new Promise((r) => setTimeout(r, 500))
      }
      hide()
    }
    waitForEngine()
    return () => { cancelled = true }
  }, [])
}
