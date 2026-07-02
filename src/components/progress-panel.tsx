import { Progress } from "@/components/ui/progress"

interface ProgressPanelProps {
  progress: number
  label?: string
  title?: string
}

export function ProgressPanel({ progress, label, title }: ProgressPanelProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 animate-in fade-in duration-150">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-card-foreground">{label || "Processing..."}</span>
        <span className="text-xs text-muted-foreground tabular-nums">{progress}%</span>
      </div>
      <Progress value={progress} className="h-1" />
      {title && (
        <p className="text-[11px] text-muted-foreground/60 mt-2">{title} in progress</p>
      )}
    </div>
  )
}
