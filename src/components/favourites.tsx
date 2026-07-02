import { Star, FileText, Trash2 } from "lucide-react"
import { useState, useEffect } from "react"

interface Favourite {
  name: string
  path: string
  addedAt: number
}

const STORAGE_KEY = "orial-pdf-favourites"

function load(): Favourite[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

export function FavouritesPage({ onOpenFile }: { onOpenFile?: (path: string) => void }) {
  const [items, setItems] = useState<Favourite[]>(load)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch { /* ignore */ }
  }, [items])

  const remove = (path: string) => setItems((prev) => prev.filter((f) => f.path !== path))

  if (items.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Star className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-card-foreground mb-1">No Favourites</h2>
          <p className="text-sm text-muted-foreground">Star files to add them to your favourites</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-10 py-10">
        <h1 className="text-2xl font-bold tracking-tight text-card-foreground mb-6">Favourites</h1>
        <div className="flex flex-col gap-1">
          {items.map((item) => (
            <div
              key={item.path}
              onClick={() => onOpenFile?.(item.path)}
              className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 hover:border-ring/30 hover:bg-accent transition-all cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary shrink-0">
                <FileText className="h-5 w-5 text-card-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-card-foreground truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground/60 truncate">{item.path}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); remove(item.path) }}
                className="flex h-7 w-7 items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 hover:bg-secondary transition-all"
              >
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
