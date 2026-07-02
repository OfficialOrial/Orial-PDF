import { History, Clock } from "lucide-react"
import { useState } from "react"

interface HistoryEntry {
  action: string
  tool: string
  file: string
  time: string
  timestamp: number
}

const STORAGE_KEY = "orial-pdf-history"

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

export function HistoryPage() {
  const [entries] = useState<HistoryEntry[]>(loadHistory)

  if (entries.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <History className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-card-foreground mb-1">No History Yet</h2>
          <p className="text-sm text-muted-foreground">Your processing history will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-10 py-10">
        <h1 className="text-2xl font-bold tracking-tight text-card-foreground mb-6">History</h1>
        <div className="flex flex-col gap-1">
          {entries.map((entry, i) => (
            <div
              key={i}
              className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 transition-all"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary shrink-0">
                <Clock className="h-5 w-5 text-card-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-card-foreground truncate">{entry.action}</p>
                <p className="text-xs text-muted-foreground/60 truncate">{entry.file}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-card-foreground">{entry.tool}</p>
                <p className="text-xs text-muted-foreground/50">{entry.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
