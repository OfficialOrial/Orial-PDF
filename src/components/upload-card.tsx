import type { FileInfo } from "@/lib/file-upload"
import { FileText, Image, X, ArrowUp, ArrowDown } from "lucide-react"

interface UploadCardProps {
  file: FileInfo
  index: number
  total: number
  showReorder?: boolean
  onMoveUp?: (index: number) => void
  onMoveDown?: (index: number) => void
  onRemove: (index: number) => void
}

function getFileIcon(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() || ""
  const imageExts = ["png", "jpg", "jpeg", "bmp", "webp", "tiff", "gif"]
  if (imageExts.includes(ext)) return Image
  return FileText
}

export function UploadCard({ file, index, total, showReorder, onMoveUp, onMoveDown, onRemove }: UploadCardProps) {
  const Icon = getFileIcon(file.name)
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border/60 px-3 py-2.5 bg-background group hover:border-border transition-colors">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="flex-1 text-xs font-medium text-card-foreground truncate">{file.name}</span>
      <span className="text-[10px] text-muted-foreground/60 tabular-nums shrink-0">{file.sizeLabel}</span>
      {showReorder && (
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {index > 0 && (
            <button onClick={() => onMoveUp?.(index)} className="h-5 w-5 rounded hover:bg-accent flex items-center justify-center">
              <ArrowUp className="h-3 w-3" />
            </button>
          )}
          {index < total - 1 && (
            <button onClick={() => onMoveDown?.(index)} className="h-5 w-5 rounded hover:bg-accent flex items-center justify-center">
              <ArrowDown className="h-3 w-3" />
            </button>
          )}
        </div>
      )}
      <button onClick={() => onRemove(index)} className="h-5 w-5 rounded hover:bg-accent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <X className="h-3 w-3" />
      </button>
    </div>
  )
}
