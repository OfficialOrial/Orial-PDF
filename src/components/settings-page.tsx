import { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useTheme } from "@/contexts/theme-context"
import { useCompact } from "@/contexts/compact-context"
import { cn } from "@/lib/utils"
import { invoke } from "@tauri-apps/api/core"
import { open } from "@tauri-apps/plugin-dialog"
import {
  Monitor, Eye, FolderOpen,
  Bell, Shield, Info,
  HardDrive, Zap, Code, Folder, Trash2,
  Server, RefreshCw
} from "lucide-react"

interface AppSettings {
  toggles: Record<string, boolean>
  theme: string | null
  compact_mode: boolean
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={cn("relative h-5 w-9 rounded-full transition-all duration-200 shrink-0", checked ? "bg-foreground" : "bg-border")}>
      <div className={cn("absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background shadow-sm transition-all duration-200", checked ? "translate-x-4" : "")} />
    </button>
  )
}

function SegmentedControl({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)}
          className={cn("rounded-md px-3 py-1 text-xs font-medium transition-all", value === opt ? "bg-secondary text-card-foreground shadow-sm" : "text-muted-foreground hover:text-card-foreground")}>
          {opt}
        </button>
      ))}
    </div>
  )
}

const categories = [
  { id: "appearance", label: "Appearance", icon: Eye },
  { id: "output", label: "Output", icon: Folder },
  { id: "performance", label: "Performance", icon: Zap },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Security", icon: Shield },
  { id: "about", label: "About", icon: Info },
  { id: "developer", label: "Developer", icon: Code },
]

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const { compact, setCompact } = useCompact()
  const [outputDir, setOutputDir] = useState("Loading...")
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    "Show Notifications": false, "Sound Effects": false, "Privacy Mode": true,
    "Hardware Acceleration": true, "Automatic Updates": false, "Compact Mode": false,
  })
  const [themeValue, setThemeValue] = useState(theme === "dark" ? "Dark" : "Light")
  const [engineStatus, setEngineStatus] = useState<string>("checking...")
  const [enginePort, setEnginePort] = useState<number>(0)
  const [activeSection, setActiveSection] = useState("appearance")
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const scrollRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    invoke<string>("get_output_dir").then(setOutputDir).catch(() => setOutputDir("Documents/Orial PDF"))
    invoke<AppSettings>("load_settings").then((s) => {
      if (s.toggles) setToggles(s.toggles)
      if (s.theme) { setThemeValue(s.theme); if ((s.theme === "Dark") !== (theme === "dark")) toggleTheme() }
      if (s.compact_mode !== undefined) setCompact(s.compact_mode)
    }).catch(() => {})
    invoke<any>("get_engine_diagnostics").then((d) => {
      const status = typeof d.status === "object"
        ? "Running"
        : typeof d.status === "string"
          ? d.status
          : "Unknown"
      setEngineStatus(status)
      setEnginePort(d.port || 0)
    }).catch(() => setEngineStatus("offline"))
  }, [])

  const persist = useCallback((newToggles: Record<string, boolean>, newTheme?: string, newCompact?: boolean) => {
    const settings: AppSettings = { toggles: newToggles, theme: newTheme ?? themeValue, compact_mode: newCompact ?? compact }
    invoke("save_settings", { settings }).catch(console.error)
  }, [themeValue, compact])

  const handleBrowseOutput = async () => {
    const selected = await open({ directory: true, title: "Choose Output Directory" })
    if (selected) {
      const dir = Array.isArray(selected) ? selected[0] : selected
      setOutputDir(dir)
      await invoke("set_output_dir", { dir }).catch(console.error)
    }
  }

  const handleToggle = (label: string) => {
    const next = { ...toggles, [label]: !toggles[label] }
    setToggles(next)
    if (label === "Compact Mode") setCompact(next[label])
    persist(next)
  }

  const handleThemeChange = (v: string) => {
    setThemeValue(v)
    if ((v === "Dark") !== (theme === "dark")) toggleTheme()
    persist(toggles, v)
  }

  const handleClearHistory = async () => {
    try {
      await invoke("clear_recent_history")
      localStorage.removeItem("orial-recent-files")
    } catch {}
  }

  const scrollToSection = (id: string) => {
    setActiveSection(id)
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleScroll = () => {
      let current = "about"
      for (const cat of categories) {
        const ref = sectionRefs.current[cat.id]
        if (ref) {
          const rect = ref.getBoundingClientRect()
          if (rect.top <= 120) current = cat.id
        }
      }
      setActiveSection(current)
    }
    el.addEventListener("scroll", handleScroll, { passive: true })
    return () => el.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="flex h-full overflow-hidden">
      <nav ref={navRef} className="w-44 shrink-0 border-r border-border bg-card overflow-y-auto p-2 space-y-0.5">
        <div className="px-3 py-2.5 border-b border-border mb-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">Settings</p>
        </div>
        {categories.map((cat) => {
          const Icon = cat.icon
          return (
            <button
              key={cat.id}
              onClick={() => scrollToSection(cat.id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all text-left",
                activeSection === cat.id
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground/70 hover:text-card-foreground hover:bg-accent/50"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{cat.label}</span>
            </button>
          )
        })}
      </nav>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-8 py-8">
          <div ref={(el) => { sectionRefs.current["appearance"] = el }} id="appearance">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">Appearance</p>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border/50">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Monitor className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Theme</p>
                      <p className="text-xs text-muted-foreground/70">Choose your preferred appearance</p>
                    </div>
                    <SegmentedControl options={["Light", "Dark"]} value={themeValue} onChange={handleThemeChange} />
                  </div>
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Eye className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Compact Mode</p>
                      <p className="text-xs text-muted-foreground/70">Reduce spacing throughout the UI</p>
                    </div>
                    <Toggle checked={toggles["Compact Mode"]} onChange={() => handleToggle("Compact Mode")} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div ref={(el) => { sectionRefs.current["output"] = el }} id="output" className="mt-4">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">Output</p>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Folder className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Output Directory</p>
                      <p className="text-xs text-muted-foreground/70 truncate">{outputDir}</p>
                    </div>
                    <button onClick={handleBrowseOutput} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 hover:bg-accent transition-all text-xs font-medium text-card-foreground shrink-0">
                      <FolderOpen className="h-3.5 w-3.5" /> Browse
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div ref={(el) => { sectionRefs.current["performance"] = el }} id="performance" className="mt-4">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">Performance</p>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border/50">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Zap className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Hardware Acceleration</p>
                      <p className="text-xs text-muted-foreground/70">Use GPU for PDF rendering</p>
                    </div>
                    <Toggle checked={toggles["Hardware Acceleration"]} onChange={() => handleToggle("Hardware Acceleration")} />
                  </div>
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><HardDrive className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Automatic Updates</p>
                      <p className="text-xs text-muted-foreground/70">Check for updates on startup</p>
                    </div>
                    <Toggle checked={toggles["Automatic Updates"]} onChange={() => handleToggle("Automatic Updates")} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div ref={(el) => { sectionRefs.current["notifications"] = el }} id="notifications" className="mt-4">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">Notifications</p>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border/50">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Bell className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Show Notifications</p>
                      <p className="text-xs text-muted-foreground/70">Display notifications for completed operations</p>
                    </div>
                    <Toggle checked={toggles["Show Notifications"]} onChange={() => handleToggle("Show Notifications")} />
                  </div>
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Bell className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Sound Effects</p>
                      <p className="text-xs text-muted-foreground/70">Play sounds on completed operations</p>
                    </div>
                    <Toggle checked={toggles["Sound Effects"]} onChange={() => handleToggle("Sound Effects")} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div ref={(el) => { sectionRefs.current["privacy"] = el }} id="privacy" className="mt-4">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">Privacy & Security</p>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border/50">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Shield className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Privacy Mode</p>
                      <p className="text-xs text-muted-foreground/70">No telemetry, all processing is local</p>
                    </div>
                    <Toggle checked={toggles["Privacy Mode"]} onChange={() => handleToggle("Privacy Mode")} />
                  </div>
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0"><Trash2 className="h-4 w-4 text-card-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-card-foreground">Clear Recent History</p>
                      <p className="text-xs text-muted-foreground/70">Clear list of recently opened files</p>
                    </div>
                    <button onClick={handleClearHistory} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 hover:bg-accent transition-all text-xs font-medium text-card-foreground shrink-0">
                      <Trash2 className="h-3.5 w-3.5" /> Clear
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div ref={(el) => { sectionRefs.current["about"] = el }} id="about" className="mt-4">
            <Card className="cursor-default">
              <CardContent className="p-5 text-center">
                <img src="/favicon.svg" alt="Orial PDF" className="h-12 w-12 mx-auto mb-3" />
                <h1 className="text-base font-bold text-card-foreground">Orial PDF</h1>
                <p className="text-xs text-muted-foreground mt-0.5">Privacy-first PDF editor</p>
                <p className="text-[11px] text-muted-foreground/60 mt-0.5">Version 0.1.0</p>
                <div className="mt-4 space-y-1 text-[11px] text-muted-foreground/60">
                  <p>Built with Tauri 2.x + React + Rust</p>
                  <p>PDF engine: Stirling-PDF</p>
                  <p>OCR engine: Tesseract</p>
                </div>
                <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/50">
                  <Shield className="h-3 w-3" />
                  <span>All processing is done locally on your device.</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div ref={(el) => { sectionRefs.current["developer"] = el }} id="developer" className="mt-4">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="px-5 pt-4 pb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">Developer</p>
                </div>
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-2"><Server className="h-4 w-4 text-card-foreground" /><span className="text-sm font-medium text-card-foreground">Engine Status</span></div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg border border-border/60 p-3"><span className="text-muted-foreground">Status</span><p className="font-mono text-card-foreground mt-1">{engineStatus}</p></div>
                    <div className="rounded-lg border border-border/60 p-3"><span className="text-muted-foreground">Port</span><p className="font-mono text-card-foreground mt-1">{enginePort || "-"}</p></div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => invoke("restart_engine").then(() => setEngineStatus("Restarting...")).catch(console.error)}
                      className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 hover:bg-accent text-xs font-medium">
                      <RefreshCw className="h-3.5 w-3.5" />Restart Engine
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="h-8" />
        </div>
      </div>
    </div>
  )
}
