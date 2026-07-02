import { useState, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  type FileInfo,
  openFileDialog,
  validateFiles,
} from "@/lib/file-upload"
import { Upload, Play, ArrowUp } from "lucide-react"
import { UploadCard } from "@/components/upload-card"
import { ProgressPanel } from "@/components/progress-panel"
import { ResultCard } from "@/components/result-card"

interface FileUploadProps {
  accept: string
  multiple: boolean
  title: string
  description: string
  icon: any
  processing: boolean
  progress: number
  result: { success: boolean; message: string; outputPath?: string } | null
  error: string | null
  files: FileInfo[]
  onFilesChange: (files: FileInfo[]) => void
  onProcess: () => void
  onBack?: () => void
  processLabel?: string
  processingLabel?: string
  minFiles?: number
  showReorder?: boolean
  children?: React.ReactNode
  hideHeader?: boolean
}

export function FileUpload({
  accept,
  multiple,
  title,
  description,
  icon: Icon,
  processing,
  progress,
  result,
  error,
  files,
  onFilesChange,
  onProcess,
  onBack,
  processLabel,
  processingLabel,
  minFiles = 1,
  showReorder = false,
  hideHeader = false,
  children,
}: FileUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const dropRef = useRef<HTMLDivElement>(null)

  const allowedExtensions = accept
    ? accept.split(",").map((e) => e.trim().replace(/^\./, "").toLowerCase()).filter(Boolean)
    : []

  const handleDialog = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple, accept })
    if (cancelled) return
    const { files: valid, errors } = validateFiles(newFiles, files, allowedExtensions)
    if (valid.length > 0) {
      onFilesChange(multiple ? [...files, ...valid] : valid.slice(0, 1))
    }
    if (errors.length > 0) {
      const msg = errors.map((e) => e.message).join("\n")
      alert(msg)
    }
  }, [accept, multiple, files, onFilesChange, allowedExtensions])

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const droppedPaths: string[] = []
      const items = Array.from(e.dataTransfer.items || [])
      for (const item of items) {
        const path = item.type
        if (path) droppedPaths.push(path)
      }
      if (droppedPaths.length === 0) {
        await handleDialog()
        return
      }
      const newFiles: FileInfo[] = droppedPaths.map((path) => {
        const name = path.replace(/\\/g, "/").split("/").pop() || path
        const ext = name.split(".").pop()?.toLowerCase() || ""
        return { name, path, size: 0, sizeLabel: "--", extension: ext }
      })
      const { files: valid, errors } = validateFiles(newFiles, files, allowedExtensions)
      if (valid.length > 0) {
        onFilesChange(multiple ? [...files, ...valid] : valid.slice(0, 1))
      }
      if (errors.length > 0) {
        const msg = errors.map((e) => e.message).join("\n")
        alert(msg)
      }
    },
    [files, multiple, onFilesChange, allowedExtensions, handleDialog],
  )

  const moveFile = (index: number, dir: "up" | "down") => {
    const t = dir === "up" ? index - 1 : index + 1
    if (t < 0 || t >= files.length) return
    const f = [...files]; [f[index], f[t]] = [f[t], f[index]]; onFilesChange(f)
  }

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index))
  }

  const canProcess = files.length >= minFiles && !processing

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleDialog()
    }
  }

  const hasFiles = files.length > 0

  return (
    <div className="flex h-full flex-col">
      {!hideHeader && (
        <div className="flex items-center gap-3 border-b border-border px-5 py-2.5 shrink-0">
          {onBack && (
            <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent transition-colors">
              <ArrowUp className="h-3.5 w-3.5 text-card-foreground -rotate-90" />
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
      )}

      <div className="flex flex-1 overflow-hidden">
        {!hasFiles ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <div
              ref={dropRef}
              tabIndex={0}
              role="button"
              aria-label={`Upload ${title}`}
              onClick={handleDialog}
              onKeyDown={handleKeyDown}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center gap-4 p-14 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-foreground/30 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                dragOver && "border-foreground bg-foreground/5 scale-[1.01]",
              )}
            >
              <Upload className={cn("h-10 w-10 mb-1", dragOver ? "text-foreground" : "text-muted-foreground/30")} />
              <div className="text-center">
                <p className="text-sm font-semibold text-card-foreground">
                  {dragOver ? "Drop files here" : `Drop your ${multiple ? "files" : "file"} here`}
                </p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  {accept ? `Accepts ${accept}` : "Supports all file types"}
                </p>
              </div>
              <Button size="lg" className="gap-3 px-8 mt-4 text-xs tracking-wider uppercase font-semibold">
                <Upload className="h-4 w-4" />{multiple ? "Select Files" : "Select File"}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="w-72 shrink-0 border-r border-border bg-card overflow-y-auto flex flex-col">
              <div className="p-3 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                    {files.length} file{files.length !== 1 ? "s" : ""}
                  </p>
                  {multiple && (
                    <button onClick={handleDialog} className="text-[11px] text-muted-foreground/60 hover:text-card-foreground transition-colors">
                      + Add more
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  {files.map((file, i) => (
                    <UploadCard
                      key={file.name + i}
                      file={file}
                      index={i}
                      total={files.length}
                      showReorder={showReorder}
                      onMoveUp={(i) => moveFile(i, "up")}
                      onMoveDown={(i) => moveFile(i, "down")}
                      onRemove={removeFile}
                    />
                  ))}
                </div>
              </div>
              {children && <div className="p-3 flex-1 overflow-y-auto">{children}</div>}
              {!children && (
                <div className="p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 mb-1.5">About</p>
                  <p className="text-[10px] text-muted-foreground/50 leading-relaxed">
                    {description} All processing is done locally on your device.
                  </p>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-5" ref={dropRef}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              {error && (
                <div className="mb-4">
                  <ResultCard success={false} message={error} />
                </div>
              )}

              {processing && (
                <div className="mb-4">
                  <ProgressPanel progress={progress} label={processingLabel || "Processing..."} title={title} />
                </div>
              )}

              {result && (
                <ResultCard success={result.success} message={result.message} outputPath={result.outputPath} />
              )}

              {!processing && !result && !error && (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <Icon className="h-10 w-10 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready to process</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Click "{processLabel || title}" to start</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {hasFiles && (
        <div className="flex items-center justify-between border-t border-border bg-card px-5 py-2.5 shrink-0">
          <button
            onClick={() => onFilesChange([])}
            className="text-[11px] text-muted-foreground/50 hover:text-card-foreground transition-colors"
          >
            Clear all
          </button>
          <Button
            variant="default"
            size="lg"
            disabled={!canProcess}
            onClick={onProcess}
            className="gap-3 px-7 text-xs uppercase tracking-wider font-semibold"
          >
            {processing ? (
              <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />{processingLabel || "Processing..."}</>
            ) : (
              <><Play className="h-4 w-4" />{processLabel || title}</>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
