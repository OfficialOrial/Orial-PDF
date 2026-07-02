import { useState, useCallback, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Dashboard } from "@/components/dashboard"
import { SettingsPage } from "@/components/settings-page"
import { ToolPage } from "@/components/tool-page"
import { AllTools } from "@/components/all-tools"
import { PdfView } from "@/components/pdf-view"
import { RecentFilesPage } from "@/components/recent-files"
import { HistoryPage } from "@/components/history"
import { FavouritesPage } from "@/components/favourites"
import { getToolComponent } from "@/components/tools/tool-router"
import { TabBar, type Tab } from "@/components/tab-bar"
import { PropertiesPanel } from "@/components/properties-panel"
import { StatusBar } from "@/components/status-bar"
import { useRecentFiles } from "@/lib/use-recent-files"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight, PanelRightOpen } from "lucide-react"

let tabCounter = 0
function nextTabId() { return `tab-${++tabCounter}` }

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [propertiesOpen, setPropertiesOpen] = useState(false)
  const [showHome, setShowHome] = useState(true)
  const [tabs, setTabs] = useState<Tab[]>([])
  const [activeTabId, setActiveTabId] = useState<string | null>(null)
  const [serverOk, setServerOk] = useState(false)

  const { files: recentFiles, addFile: addRecentFile, removeFile: removeRecentFile } = useRecentFiles()

  useEffect(() => {
    let cancelled = false
    const check = async () => {
      try {
        const { invoke } = await import("@tauri-apps/api/core")
        const ok = await invoke<boolean>("check_server_status")
        if (!cancelled) setServerOk(ok)
      } catch {
        if (!cancelled) setServerOk(false)
      }
    }
    check()
    const id = setInterval(check, 10000)
    return () => { cancelled = true; clearInterval(id) }
  }, [])

  const activeTab = tabs.find((t) => t.id === activeTabId)

  const openTool = useCallback((view: string, title?: string, data?: string) => {
    setShowHome(false)
    const existing = tabs.find((t) => t.view === view && t.data === data)
    if (existing) {
      setActiveTabId(existing.id)
      return
    }
    const newTab: Tab = { id: nextTabId(), view, title: title || view, data, pinned: false }
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(newTab.id)
  }, [tabs])

  const handleSelectTab = useCallback((id: string) => {
    setShowHome(false)
    setActiveTabId(id)
  }, [])

  const handleCloseTab = useCallback((id: string) => {
    setTabs((prev) => {
      const idx = prev.findIndex((t) => t.id === id)
      if (idx === -1) return prev
      const newTabs = prev.filter((t) => t.id !== id)
      if (activeTabId === id) {
        if (newTabs.length > 0) {
          setActiveTabId(newTabs[Math.min(idx, newTabs.length - 1)].id)
        } else {
          setActiveTabId(null)
          setShowHome(true)
        }
      }
      return newTabs
    })
  }, [activeTabId])

  const handleAddTab = useCallback(() => {
    openTool("All Tools", "All Tools")
  }, [openTool])

  const handleReorderTabs = useCallback((newTabs: Tab[]) => {
    setTabs(newTabs)
  }, [])

  const handleDuplicateTab = useCallback((id: string) => {
    const tab = tabs.find((t) => t.id === id)
    if (tab) {
      const newTab: Tab = { id: nextTabId(), view: tab.view, title: tab.title, data: tab.data, pinned: false }
      setTabs((prev) => [...prev, newTab])
      setActiveTabId(newTab.id)
    }
  }, [tabs])

  const handleTogglePin = useCallback((id: string) => {
    setTabs((prev) => prev.map((t) => t.id === id ? { ...t, pinned: !t.pinned } : t))
  }, [])

  const handleRenameTab = useCallback((id: string, title: string) => {
    setTabs((prev) => prev.map((t) => t.id === id ? { ...t, title } : t))
  }, [])

  const handleNavigate = useCallback((view: string) => {
    if (view === "Home") {
      setShowHome(true)
      setActiveTabId(null)
      return
    }
    openTool(view)
  }, [openTool])

  const handleOpenFile = useCallback(async () => {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog")
      const selected = await open({
        multiple: false,
        filters: [{ name: "PDF", extensions: ["pdf"] }],
      })
      if (selected && typeof selected === "string") {
        addRecentFile(selected)
        openTool("PDF Viewer", "PDF Viewer", selected)
      }
    } catch {
      // user cancelled or dialog unavailable
    }
  }, [openTool, addRecentFile])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "o") {
        e.preventDefault()
        handleOpenFile()
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [handleOpenFile])

  const renderView = (view: string, data?: string) => {
    switch (view) {
      case "Settings": return <SettingsPage />
      case "All Tools": return <AllTools onSelectTool={(t) => openTool(t)} />
      case "PDF Viewer": return <PdfView initialFile={data} />
      case "Recent Files": return <RecentFilesPage files={recentFiles} onOpenFile={(p) => { addRecentFile(p); openTool("PDF Viewer", "PDF Viewer", p) }} onRemoveFile={removeRecentFile} />
      case "Favourite": return <FavouritesPage onOpenFile={(p) => { addRecentFile(p); openTool("PDF Viewer", "PDF Viewer", p) }} />
      case "History": return <HistoryPage />
      case "Design System": return <div className="p-8 text-muted-foreground">Design System</div>
      default: {
        const ToolComponent = getToolComponent(view)
        if (ToolComponent) return <ToolComponent onBack={() => openTool("All Tools", "All Tools")} />
        return <ToolPage tool={view} onBack={() => openTool("All Tools", "All Tools")} />
      }
    }
  }

  const viewName = activeTab?.view || ""
  const fileName = activeTab?.data?.split(/[\\/]/).pop() || ""

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      <Sidebar collapsed={sidebarCollapsed} activeView={showHome ? "Home" : (activeTab?.view || "Home")} onNavigate={handleNavigate} />

      <div className="flex flex-1 flex-col min-w-0">
        <TabBar
            tabs={tabs}
            activeTabId={activeTabId || ""}
            onSelectTab={handleSelectTab}
            onCloseTab={handleCloseTab}
            onAddTab={handleAddTab}
            onReorderTabs={handleReorderTabs}
            onDuplicateTab={handleDuplicateTab}
            onTogglePin={handleTogglePin}
            onRenameTab={handleRenameTab}
          />

        <div className="flex flex-1 overflow-hidden">
          <main className="flex-1 overflow-hidden">
            {showHome ? <Dashboard onOpenFile={handleOpenFile} onNavigate={handleNavigate} /> : activeTab ? renderView(activeTab.view, activeTab.data) : <Dashboard onOpenFile={handleOpenFile} onNavigate={handleNavigate} />}
          </main>

          <PropertiesPanel
            open={propertiesOpen}
            onClose={() => setPropertiesOpen(false)}
            title={viewName || "Properties"}
          >
            {fileName && (
              <div className="rounded-lg border border-sidebar-border bg-card px-3 py-2">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/60">File</p>
                <p className="text-xs text-card-foreground mt-0.5 font-medium truncate">{fileName}</p>
              </div>
            )}
          </PropertiesPanel>
        </div>

        <StatusBar
          engineOk={serverOk}
          leftContent={
            activeTab && (
              <span className="truncate">{fileName || viewName}</span>
            )
          }
          rightContent={
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPropertiesOpen((p) => !p)}
                className={cn(
                  "flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors",
                  propertiesOpen ? "text-foreground/70" : "text-muted-foreground/40 hover:text-foreground/60"
                )}
              >
                <PanelRightOpen className="h-3 w-3" />
                Properties
              </button>
            </div>
          }
        />
      </div>

      <button
        onClick={() => setSidebarCollapsed((p) => !p)}
        className={cn(
          "fixed top-1/2 -translate-y-1/2 z-40 flex h-9 w-5 items-center justify-center rounded-r-md border border-l-0 border-border bg-card shadow-sm hover:bg-accent transition-all",
          sidebarCollapsed ? "left-0" : "left-[240px]"
        )}
      >
        {sidebarCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </div>
  )
}
