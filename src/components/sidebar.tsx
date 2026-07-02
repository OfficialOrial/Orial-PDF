import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  FileText, Home, Combine, Scissors, Shrink, FileImage, FileSearch, PenTool,
  Files, Lock, PenSquare, ChevronRight, Clock, Star, History,
  Settings, Search, ChevronDown, LayoutDashboard
} from "lucide-react"

const essentialTools = [
  { icon: FileText, label: "PDF Viewer" },
  { icon: Combine, label: "Merge PDF" },
  { icon: Scissors, label: "Split PDF" },
  { icon: Shrink, label: "Compress PDF" },
  { icon: FileImage, label: "Convert" },
  { icon: FileSearch, label: "OCR PDF" },
  { icon: PenTool, label: "Edit PDF" },
  { icon: Files, label: "Organize PDF" },
  { icon: Lock, label: "Protect PDF" },
  { icon: PenSquare, label: "Sign PDF" },
]

const files = [
  { icon: Clock, label: "Recent Files", count: 0 },
  { icon: Star, label: "Favourite", count: 0 },
  { icon: History, label: "History" },
]

interface SidebarProps {
  collapsed: boolean
  activeView: string
  onNavigate: (view: string) => void
}

export function Sidebar({ collapsed, activeView, onNavigate }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <aside
      className={cn(
        "flex flex-col bg-background transition-all duration-300 ease-in-out overflow-hidden shrink-0 z-30",
        collapsed ? "w-0 min-w-0 border-r-0" : "w-[240px] min-w-[240px] border-r border-border"
      )}
    >
      {/* Logo Header */}
      {!collapsed && (
        <div className="flex h-14 items-center gap-3 px-4 shrink-0 border-b border-border">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg">
            <img src="/favicon.svg" alt="Orial PDF" className="h-8 w-8" />
          </div>
          <div className="flex items-center justify-between flex-1 min-w-0">
            <span className="text-base font-bold tracking-tight text-card-foreground">Orial PDF</span>
            <button className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-card-foreground transition-colors">
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {!collapsed && (
        <>
          {/* Search */}
          <div className="px-3 pt-3 pb-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 rounded-lg border border-border bg-card pl-8 pr-3 text-sm text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-1 space-y-5">
            {/* Home */}
            <div className="px-2 pt-1">
              <button
                onClick={() => onNavigate("Home")}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition-all",
                  activeView === "Home"
                    ? "bg-accent text-accent-foreground"
                    : "text-card-foreground/70 hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Home className="h-4 w-4 shrink-0" />
                <span>Home</span>
              </button>
            </div>

            {/* Essential Tools */}
            <div>
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground/60">
                Tools
              </p>
              <div className="flex flex-col gap-0.5">
                {essentialTools.map((item) => {
                  const Icon = item.icon
                  const isActive = activeView === item.label
                  return (
                    <button
                      key={item.label}
                      onClick={() => onNavigate(item.label)}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition-all",
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-card-foreground/70 hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate flex-1 text-left">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* View All Tools */}
            <div className="px-2">
              <button
                onClick={() => onNavigate("All Tools")}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-bold transition-all",
                  activeView === "All Tools"
                    ? "border-ring/40 bg-accent text-accent-foreground shadow-sm"
                    : "border-border bg-card text-card-foreground hover:border-ring/20 hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" />
                <span>All Tools</span>
                <ChevronRight className="h-3.5 w-3.5 ml-auto shrink-0 text-muted-foreground/30" />
              </button>
            </div>

            {/* Files Section */}
            <div>
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground/60">
                Files
              </p>
              <div className="flex flex-col gap-0.5">
                {files.map((item) => {
                  const Icon = item.icon
                  const isActive = activeView === item.label
                  return (
                    <button
                      key={item.label}
                      onClick={() => onNavigate(item.label)}
                      className={cn(
                        "group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition-all",
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "text-card-foreground/70 hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate flex-1 text-left">{item.label}</span>
                      {item.count !== undefined && (
                        <span className="text-[11px] text-muted-foreground/50 tabular-nums">{item.count}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Settings Footer */}
          <div className="border-t border-border px-2 py-2">
            <button
              onClick={() => onNavigate("Settings")}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border px-4 py-2.5 text-sm font-bold transition-all",
                activeView === "Settings"
                  ? "border-ring/40 bg-accent text-accent-foreground shadow-sm"
                  : "border-border bg-card text-card-foreground hover:border-ring/20 hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>Settings</span>
              <ChevronRight className="h-3.5 w-3.5 ml-auto shrink-0 text-muted-foreground/30" />
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
