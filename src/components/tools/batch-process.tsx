import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  Layers, ArrowLeft, Upload, FileText, CheckCircle2,
  AlertCircle, Trash2, ChevronDown
} from "lucide-react"
import { openFileDialog, validateFiles } from "@/lib/file-upload"

interface BatchFile {
  name: string
  size: string
  status: "pending" | "processing" | "done" | "error"
}

export function BatchProcess({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<BatchFile[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleAddFiles = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: true, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, [], ["pdf"])
    const batchFiles: BatchFile[] = valid.map((f) => ({ name: f.name, size: f.sizeLabel, status: "pending" }))
    setFiles((prev) => [...prev, ...batchFiles])
  }, [])

  const handleProcess = async () => {
    setProcessing(true); setProgress(0)
    setFiles((prev) => prev.map((f) => ({ ...f, status: "pending" })))
    for (let i = 0; i < files.length; i++) {
      setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: "processing" } : f))
      await new Promise((r) => setTimeout(r, 600))
      setFiles((prev) => prev.map((f, idx) => idx === i ? { ...f, status: i % 4 === 3 ? "error" : "done" } : f))
      setProgress(((i + 1) / files.length) * 100)
    }
    setProcessing(false)
  }

  const stats = {
    total: files.length,
    done: files.filter((f) => f.status === "done").length,
    errors: files.filter((f) => f.status === "error").length,
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><Layers className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">Batch Process</h1><p className="text-xs text-muted-foreground">Process multiple files at once</p></div>
        <Badge variant="outline" className="text-[9px] ml-2">{files.length} files</Badge>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: operation selection */}
        <div className="w-64 shrink-0 border-r border-border bg-card overflow-y-auto p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-3">Operation</p>
          <div className="space-y-1.5">
            {["Compress", "Convert to PDF", "OCR", "Protect", "Optimize", "Rotate"].map((op) => (
              <button key={op} className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all",
                op === "Compress" ? "bg-accent text-accent-foreground" : "hover:bg-accent/50 text-card-foreground/70"
              )}>
                <div className={cn("flex h-4 w-4 items-center justify-center rounded-full border", op === "Compress" ? "border-foreground bg-foreground" : "border-muted-foreground/30")}>
                  {op === "Compress" && <div className="h-1.5 w-1.5 rounded-full bg-background" />}
                </div>
                <span className="text-xs">{op}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-xs font-semibold text-muted-foreground/60 mb-3 uppercase tracking-wider">Settings</p>
            <div className="space-y-3">
              {[
                { label: "Output folder", value: "Same as source" },
                { label: "Naming", value: "Original + suffix" },
                { label: "Overwrite", value: "Ask" },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">{s.label}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-card-foreground">{s.value}</span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground/30" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center: File table */}
        <div className="flex-1 overflow-y-auto bg-muted/30">
          <div className="p-6">
            {/* Summary */}
            {(stats.done > 0 || stats.errors > 0) && (
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5 text-card-foreground" />
                  <span className="tabular-nums">{stats.done} completed</span>
                </div>
                {stats.errors > 0 && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                    <span className="tabular-nums">{stats.errors} failed</span>
                  </div>
                )}
              </div>
            )}

            {processing && <Progress value={progress} className="h-1.5 mb-4" />}

            {/* Table */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center h-9 px-4 bg-card border-b border-border">
                {["File", "Size", "Status"].map((h) => (
                  <div key={h} className={cn(
                    "text-[10px] font-semibold text-muted-foreground/60 uppercase tracking-wider",
                    h === "File" ? "flex-1" : h === "Size" ? "w-20" : "w-24 text-right"
                  )}>{h}</div>
                ))}
              </div>
              <div className="divide-y divide-border/50">
                {files.map((file) => (
                  <div key={file.name} className={cn("flex items-center px-4 py-3 transition-colors", file.status === "processing" && "bg-accent/30")}>
                    <div className="flex-1 flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="text-xs font-medium text-card-foreground truncate">{file.name}</span>
                    </div>
                    <div className="w-20 text-[10px] text-muted-foreground/60 tabular-nums">{file.size}</div>
                    <div className="w-24 flex justify-end">
                      {file.status === "pending" && <Badge variant="outline" className="text-[9px]">Pending</Badge>}
                      {file.status === "processing" && <Badge className="text-[9px] bg-foreground text-background">Processing</Badge>}
                      {file.status === "done" && <Badge className="text-[9px] bg-foreground text-background"><CheckCircle2 className="h-2.5 w-2.5 mr-1" />Done</Badge>}
                      {file.status === "error" && <Badge variant="outline" className="text-[9px] border-destructive text-destructive">Failed</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Stats */}
        <div className="w-56 shrink-0 border-l border-border bg-card overflow-y-auto p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-3">Summary</p>
          <div className="rounded-xl border border-border/60 bg-background p-3 space-y-2">
            <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Total files</span><span className="text-card-foreground tabular-nums">{stats.total}</span></div>
            <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Completed</span><span className="text-card-foreground tabular-nums">{stats.done}</span></div>
            <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Failed</span><span className="text-card-foreground tabular-nums">{stats.errors}</span></div>
            <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Total size</span><span className="text-card-foreground tabular-nums">8.1 MB</span></div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="xs" onClick={handleAddFiles}><Upload className="h-3.5 w-3.5" />Add Files</Button>
          <Button variant="outline" size="xs" onClick={() => setFiles([])}><Trash2 className="h-3.5 w-3.5" />Clear All</Button>
        </div>
        <Button variant="default" size="lg" disabled={processing || files.length === 0} onClick={handleProcess} className="gap-2 px-6">
          {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Processing {Math.round(progress)}%...</> : <><Layers className="h-4 w-4" />Batch Process</>}
        </Button>
      </div>
    </div>
  )
}
