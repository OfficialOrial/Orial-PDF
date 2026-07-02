import { cn } from "@/lib/utils"
import { CheckCircle2, XCircle } from "lucide-react"

interface StatusBarProps {
  engineOk?: boolean
  leftContent?: React.ReactNode
  rightContent?: React.ReactNode
}

export function StatusBar({ engineOk, leftContent, rightContent }: StatusBarProps) {
  return (
    <div className="flex h-7 items-center justify-between border-t border-border bg-card px-3 shrink-0 select-none">
      <div className="flex items-center gap-3 text-[11px] text-muted-foreground/60 min-w-0">
        {leftContent}
      </div>
      <div className="flex items-center gap-2">
        {engineOk !== undefined && (
          <div className="flex items-center gap-1.5">
            {engineOk ? (
              <CheckCircle2 className="h-3 w-3 text-foreground/60" />
            ) : (
              <XCircle className="h-3 w-3 text-destructive/60" />
            )}
            <span className={cn(
              "text-[10px] font-medium",
              engineOk ? "text-foreground/50" : "text-destructive/60"
            )}>
              {engineOk ? "Engine Ready" : "Engine Offline"}
            </span>
          </div>
        )}
        {rightContent}
      </div>
    </div>
  )
}
