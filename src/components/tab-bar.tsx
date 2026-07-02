import { useRef, useEffect, useState } from "react"
import { Plus, X, Pin, Copy } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Tab {
  id: string
  view: string
  title: string
  data?: string
  pinned?: boolean
}

interface TabBarProps {
  tabs: Tab[]
  activeTabId: string
  onSelectTab: (id: string) => void
  onCloseTab: (id: string) => void
  onAddTab: () => void
  onReorderTabs?: (tabs: Tab[]) => void
  onDuplicateTab?: (id: string) => void
  onTogglePin?: (id: string) => void
  onRenameTab?: (id: string, title: string) => void
}

export function TabBar({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onAddTab,
  onReorderTabs,
  onDuplicateTab,
  onTogglePin,
  onRenameTab,
}: TabBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; tabId: string } | null>(null)
  const [renaming, setRenaming] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")

  const pinnedTabs = tabs.filter((t) => t.pinned)
  const unpinnedTabs = tabs.filter((t) => !t.pinned)
  const orderedTabs = [...pinnedTabs, ...unpinnedTabs]

  useEffect(() => {
    if (scrollRef.current) {
      const el = scrollRef.current.querySelector(`[data-tab-id="${activeTabId}"]`)
      el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" })
    }
  }, [activeTabId])

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextMenu(null)
    }
    if (contextMenu) {
      window.addEventListener("click", handleClickOutside)
      window.addEventListener("keydown", handleKeyDown)
      return () => {
        window.removeEventListener("click", handleClickOutside)
        window.removeEventListener("keydown", handleKeyDown)
      }
    }
  }, [contextMenu])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "w") {
        e.preventDefault()
        if (activeTabId) onCloseTab(activeTabId)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "t") {
        e.preventDefault()
        onAddTab()
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Tab") {
        e.preventDefault()
        if (tabs.length > 1) {
          const idx = tabs.findIndex((t) => t.id === activeTabId)
          const next = (e.shiftKey ? idx - 1 + tabs.length : idx + 1) % tabs.length
          onSelectTab(tabs[next].id)
        }
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [activeTabId, tabs, onCloseTab, onAddTab, onSelectTab])

  const handleContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY, tabId })
  }

  const handleMiddleClick = (e: React.MouseEvent, tabId: string) => {
    if (e.button === 1) {
      e.preventDefault()
      onCloseTab(tabId)
    }
  }

  const handleDoubleClick = (tabId: string, title: string) => {
    if (!onRenameTab) return
    setRenaming(tabId)
    setRenameValue(title)
  }

  const handleRenameSubmit = (tabId: string) => {
    if (renameValue.trim() && onRenameTab) {
      onRenameTab(tabId, renameValue.trim())
    }
    setRenaming(null)
  }

  const handleDragStart = (index: number) => {
    setDragIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDropIndex(index)
  }

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault()
    if (dragIndex === null || dragIndex === targetIndex || !onReorderTabs) {
      setDragIndex(null)
      setDropIndex(null)
      return
    }
    const newTabs = [...tabs]
    const [moved] = newTabs.splice(dragIndex, 1)
    newTabs.splice(targetIndex, 0, moved)
    onReorderTabs(newTabs)
    setDragIndex(null)
    setDropIndex(null)
  }

  const closeOthers = (tabId: string) => {
    const tab = tabs.find((t) => t.id === tabId)
    if (tab?.pinned) {
      tabs.forEach((t) => { if (t.id !== tabId && !t.pinned) onCloseTab(t.id) })
    } else {
      tabs.forEach((t) => { if (t.id !== tabId) onCloseTab(t.id) })
    }
    setContextMenu(null)
  }

  const closeToRight = (tabId: string) => {
    const idx = tabs.findIndex((t) => t.id === tabId)
    tabs.slice(idx + 1).forEach((t) => onCloseTab(t.id))
    setContextMenu(null)
  }

  const duplicateTab = (tabId: string) => {
    onDuplicateTab?.(tabId)
    setContextMenu(null)
  }

  const togglePin = (tabId: string) => {
    onTogglePin?.(tabId)
    setContextMenu(null)
  }

  return (
    <>
      <div className="flex h-14 items-end shrink-0 relative select-none border-b border-border" style={{ backgroundColor: "color-mix(in srgb, var(--border) 25%, transparent)" }}>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-border z-0" />
        <div
          ref={scrollRef}
          className="flex-1 flex items-end overflow-x-auto gap-px pl-2 h-full relative z-10 scrollbar-none"
        >
          {orderedTabs.map((tab, idx) => {
            const isActive = tab.id === activeTabId
            const isDragging = dragIndex === tabs.indexOf(tab)
            const isDropTarget = dropIndex === tabs.indexOf(tab)

            return (
              <div
                key={tab.id}
                data-tab-id={tab.id}
                draggable
                onDragStart={() => handleDragStart(tabs.indexOf(tab))}
                onDragOver={(e) => handleDragOver(e, tabs.indexOf(tab))}
                onDrop={(e) => handleDrop(e, tabs.indexOf(tab))}
                onDragEnd={() => { setDragIndex(null); setDropIndex(null) }}
                onClick={() => onSelectTab(tab.id)}
                onMouseDown={(e) => handleMiddleClick(e, tab.id)}
                onContextMenu={(e) => handleContextMenu(e, tab.id)}
                onDoubleClick={() => handleDoubleClick(tab.id, tab.title)}
                className={cn(
                  "group relative flex items-center pl-3 pr-1 cursor-pointer select-none rounded-t-lg transition-all duration-150",
                  "hover:bg-background/30",
                  isActive
                    ? "bg-background text-card-foreground z-20 shadow-[0_-1px_3px_-1px_rgba(0,0,0,0.06)]"
                    : "text-muted-foreground/70 hover:text-card-foreground",
                  isDragging && "opacity-50",
                  isDropTarget && "border-t-2 border-foreground",
                  tab.pinned && "pr-2",
                )}
                style={{
                  height: 48,
                    minWidth: tab.pinned ? 48 : 100,
                    maxWidth: tab.pinned ? 48 : 260,
                  marginLeft: idx === 0 ? 0 : -1,
                }}
              >
                {tab.pinned && (
                  <Pin className="h-3 w-3 shrink-0 mr-1 fill-foreground/20" />
                )}
                {renaming === tab.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onBlur={() => handleRenameSubmit(tab.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleRenameSubmit(tab.id)
                      if (e.key === "Escape") setRenaming(null)
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 bg-transparent border-b border-foreground text-xs font-medium outline-none px-0 py-0 min-w-0"
                  />
                ) : (
                  <span className={cn(
                    "flex-1 truncate text-xs leading-none pr-1",
                    isActive && "font-semibold",
                    tab.pinned && "sr-only",
                  )}>
                    {tab.title}
                  </span>
                )}
                {!tab.pinned && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onCloseTab(tab.id) }}
                    className="flex h-5 w-5 items-center justify-center rounded-md opacity-0 group-hover:opacity-100 hover:bg-border/60 transition-all shrink-0"
                    aria-label="Close tab"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <button
          onClick={onAddTab}
          className="flex items-center justify-center shrink-0 relative z-10 text-muted-foreground hover:text-card-foreground transition-colors"
          style={{ width: 38, height: 48 }}
          title="New Tab (Ctrl+T)"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Context menu */}
      {contextMenu && (
        <div
          className="fixed z-50 min-w-[180px] rounded-xl border border-border bg-card shadow-2xl py-1 animate-in fade-in slide-in-from-top-1 duration-100"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          {[
            { icon: X, label: "Close Tab", action: () => { onCloseTab(contextMenu.tabId); setContextMenu(null) } },
            { icon: X, label: "Close Others", action: () => closeOthers(contextMenu.tabId) },
            { icon: X, label: "Close to Right", action: () => closeToRight(contextMenu.tabId) },
            { separator: true },
            { icon: Copy, label: "Duplicate", action: () => duplicateTab(contextMenu.tabId) },
            { icon: Pin, label: tabs.find((t) => t.id === contextMenu.tabId)?.pinned ? "Unpin Tab" : "Pin Tab", action: () => togglePin(contextMenu.tabId) },
          ].map((item, i) =>
            "separator" in item ? (
              <div key={i} className="h-px bg-border my-1" />
            ) : (
              <button
                key={i}
                onClick={item.action}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-card-foreground hover:bg-accent transition-colors"
              >
                <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span>{item.label}</span>
              </button>
            ),
          )}
        </div>
      )}
    </>
  )
}
