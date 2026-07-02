import { FileText, Clock, Trash2 } from "lucide-react"
import type { RecentFile } from "@/lib/use-recent-files"

interface Props {
  files: RecentFile[]
  onOpenFile: (path: string) => void
  onRemoveFile?: (path: string) => void
}

export function RecentFilesPage({ files, onOpenFile, onRemoveFile }: Props) {
  if (files.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <Clock className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-card-foreground mb-1">No Recent Files</h2>
          <p className="text-sm text-muted-foreground">Files you open will appear here</p>
        </div>
      </div>
    )
  }
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-10 py-10">
        <h1 className="text-2xl font-bold tracking-tight text-card-foreground mb-6">Recent Files</h1>
        <div className="flex flex-col gap-1">
          {files.map((file) => (
            <div
              key={file.path}
              onClick={() => onOpenFile(file.path)}
              className="group flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 hover:border-ring/30 hover:bg-accent transition-all cursor-pointer"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary shrink-0">
                <FileText className="h-5 w-5 text-card-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-card-foreground truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground/60 truncate">{file.path}</p>
              </div>
              <span className="text-xs text-muted-foreground/50">{file.time}</span>
              <button
                onClick={(e) => { e.stopPropagation(); onRemoveFile?.(file.path) }}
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
