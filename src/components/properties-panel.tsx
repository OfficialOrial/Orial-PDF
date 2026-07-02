import { cn } from "@/lib/utils"
import { X } from "lucide-react"

interface PropertyItem {
  label: string
  value: string
}

interface PropertiesPanelProps {
  open: boolean
  onClose: () => void
  title?: string
  items?: PropertyItem[]
  children?: React.ReactNode
}

export function PropertiesPanel({ open, onClose, title, items, children }: PropertiesPanelProps) {
  return (
    <aside
      className={cn(
        "flex flex-col bg-sidebar border-l border-sidebar-border transition-all duration-300 ease-in-out overflow-hidden shrink-0",
        open ? "w-[260px] min-w-[260px]" : "w-0 min-w-0 border-l-0"
      )}
    >
      {open && (
        <>
          <div className="flex items-center justify-between px-4 h-10 border-b border-sidebar-border shrink-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/60">
              {title || "Properties"}
            </span>
            <button onClick={onClose} className="flex h-5 w-5 items-center justify-center rounded hover:bg-sidebar-accent transition-colors">
              <X className="h-3 w-3 text-sidebar-foreground/50" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {items?.map((item) => (
              <div key={item.label} className="rounded-lg border border-sidebar-border bg-card px-3 py-2">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/60">{item.label}</p>
                <p className="text-xs text-card-foreground mt-0.5 font-medium truncate">{item.value}</p>
              </div>
            ))}
            {children}
          </div>
        </>
      )}
    </aside>
  )
}
