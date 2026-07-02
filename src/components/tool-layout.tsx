import { cn } from "@/lib/utils"
import { ArrowUp } from "lucide-react"

interface ToolLayoutProps {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  onBack?: () => void
  children: React.ReactNode
  className?: string
}

export function ToolLayout({ icon: Icon, title, description, onBack, children, className }: ToolLayoutProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-5 py-2.5 shrink-0 min-h-0">
        {onBack && (
          <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent transition-colors">
            <ArrowUp className="h-4 w-4 text-card-foreground -rotate-90" />
          </button>
        )}
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary">
          <Icon className="h-3.5 w-3.5 text-card-foreground" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-card-foreground truncate">{title}</h1>
          <p className="text-[11px] text-muted-foreground/70 truncate">{description}</p>
        </div>
      </div>
      <div className={cn("flex-1 overflow-hidden", className)}>
        {children}
      </div>
    </div>
  )
}
