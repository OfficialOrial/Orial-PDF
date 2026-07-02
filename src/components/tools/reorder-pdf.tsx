import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  Files, ArrowLeft, GripVertical,
  Trash2, ChevronLeft, ChevronRight, Upload,
  CheckCircle2, Download, AlertCircle, FolderOpen
} from "lucide-react"
import { openFileDialog, validateFiles, type FileInfo } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

export function ReorderPdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [pageOrder, setPageOrder] = useState<number[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: false, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, [], ["pdf"])
    if (valid.length > 0) {
      setFiles(valid.slice(0, 1))
      setPageOrder([1, 2, 3, 4, 5, 6, 7, 8])
    }
  }, [])

  const movePage = (index: number, direction: "left" | "right") => {
    const target = direction === "left" ? index - 1 : index + 1
    if (target < 0 || target >= pageOrder.length) return
    const newOrder = [...pageOrder]
    ;[newOrder[index], newOrder[target]] = [newOrder[target], newOrder[index]]
    setPageOrder(newOrder)
  }

  const removePage = (index: number) => {
    setPageOrder((prev) => prev.filter((_, i) => i !== index))
  }

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const newOrder = pageOrder.join(",")
      const res = await invoke<ToolResult>("reorder_pages", { input: files[0].path, newOrder })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, pageOrder])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><Files className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">Organize PDF</h1><p className="text-xs text-muted-foreground">Reorder, remove, or extract pages</p></div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <div
              onClick={handleFile}
              className="flex flex-col items-center gap-4 p-12 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-foreground/30 transition-colors"
            >
              <Upload className="h-12 w-12 text-muted-foreground/30" />
              <div className="text-center">
                <p className="text-base font-bold text-card-foreground">Drop your PDF here</p>
                <p className="text-sm text-muted-foreground/70 mt-1.5">or click the button below to browse</p>
              </div>
              <Button size="lg" className="gap-2.5 mt-4 px-6 shadow-sm" onClick={handleFile}>
                <Upload className="h-4 w-4" />Select Files
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="w-64 shrink-0 border-r border-border bg-card overflow-y-auto p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Actions</p>
              <div className="space-y-2">
                {[
                  { icon: Trash2, label: "Delete Page", desc: "Remove selected" },
                  { icon: Files, label: "Extract Page", desc: "Save as separate PDF" },
                ].map((action) => (
                  <button key={action.label} className="flex w-full items-center gap-3 rounded-xl border border-border/60 px-3 py-2.5 hover:bg-accent transition-all">
                    <action.icon className="h-4 w-4 text-card-foreground" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-card-foreground">{action.label}</p>
                      <p className="text-[9px] text-muted-foreground">{action.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Reordering pages...</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                </div>
              )}

              {result && (
                <div className={cn("rounded-xl border p-4", result.success ? "border-foreground/20 bg-card" : "border-destructive/20 bg-card")}>
                  <div className="flex items-start gap-3">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", result.success ? "bg-foreground text-background" : "bg-destructive/10 text-destructive")}>
                      {result.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>
                        {result.success ? "Reordered" : "Failed"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{result.message}</p>
                      {result.success && result.outputPath && (
                        <div className="flex items-center gap-2 mt-3">
                          <Button size="xs" onClick={() => downloadResult(result.outputPath!)}><Download className="h-3.5 w-3.5" />Download</Button>
                          <Button variant="outline" size="xs" onClick={() => openResultFolder(result.outputPath!)}>Open Folder</Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!processing && !result && !error && (
                <div>
                  {pageOrder.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <p className="text-sm text-muted-foreground">No pages loaded. Upload a PDF to begin.</p>
                    </div>
                  ) : (
                    <div className="max-w-3xl mx-auto">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-xs text-muted-foreground">{pageOrder.length} pages</p>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {pageOrder.map((pageNum, index) => (
                          <div
                            key={`${pageNum}-${index}`}
                            className="flex flex-col items-center gap-1.5 rounded-xl border-2 border-border/50 bg-card p-2 transition-all hover:border-ring/20"
                          >
                            <GripVertical className="h-3.5 w-3.5 text-muted-foreground/30" />
                            <div className="flex h-20 w-14 items-center justify-center rounded-lg border border-border bg-background">
                              <span className="text-lg font-bold text-muted-foreground/40">{pageNum}</span>
                            </div>
                            <span className="text-[9px] font-mono text-muted-foreground tabular-nums">Page {pageNum}</span>
                            <div className="flex items-center gap-1">
                              <button onClick={() => movePage(index, "left")} className="flex h-5 w-5 items-center justify-center rounded hover:bg-accent" disabled={index === 0}>
                                <ChevronLeft className="h-3 w-3 text-muted-foreground/50" />
                              </button>
                              <button onClick={() => removePage(index)} className="flex h-5 w-5 items-center justify-center rounded hover:bg-accent">
                                <Trash2 className="h-3 w-3 text-muted-foreground/50" />
                              </button>
                              <button onClick={() => movePage(index, "right")} className="flex h-5 w-5 items-center justify-center rounded hover:bg-accent" disabled={index === pageOrder.length - 1}>
                                <ChevronRight className="h-3 w-3 text-muted-foreground/50" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="w-56 shrink-0 border-l border-border bg-card overflow-y-auto p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Document Info</p>
              <div className="rounded-xl border border-border/60 bg-background p-3 space-y-2">
                <div className="flex justify-between text-[10px]"><span className="text-muted-foreground">Pages</span><span className="text-card-foreground tabular-nums">{pageOrder.length}</span></div>
              </div>
            </div>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <span>{pageOrder.length} pages</span>
          </div>
          <Button variant="default" size="lg" disabled={processing} onClick={handleProcess} className="gap-2 px-6">
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Organizing...</> : <><Files className="h-4 w-4" />Organize PDF</>}
          </Button>
        </div>
      )}
    </div>
  )
}
