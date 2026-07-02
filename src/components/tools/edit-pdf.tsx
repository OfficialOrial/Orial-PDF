import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  ArrowLeft, Type, Image, Square,
  MousePointer2, Minus, Circle, Undo2, Redo2, Save,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  Download, ZoomIn, ZoomOut, PanelLeft, Upload,
  CheckCircle2, AlertCircle
} from "lucide-react"
import { openFileDialog, validateFiles } from "@/lib/file-upload"
import type { FileInfo } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

export function EditPdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [activeTool, setActiveTool] = useState<string | null>("select")
  const [showThumbnails] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)

  const tools = [
    { id: "select", icon: MousePointer2, label: "Select" },
    { id: "text", icon: Type, label: "Text" },
    { id: "image", icon: Image, label: "Image" },
    { id: "shape", icon: Square, label: "Shape" },
    { id: "line", icon: Minus, label: "Line" },
    { id: "circle", icon: Circle, label: "Circle" },
    { id: "highlight", icon: Square, label: "Highlight" },
  ]

  const handleFile = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: false, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, files, ["pdf"])
    if (valid.length > 0) setFiles(valid.slice(0, 1))
  }, [files])

  const handleSave = async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("edit_pdf", { input: files[0].path })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }

  return (
    <div className="flex h-full flex-col bg-muted/20">
      {files.length > 0 && (
        <div className="flex h-12 items-center gap-1 border-b border-border bg-card px-3 shrink-0">
          {onBack && (
            <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent mr-1">
              <ArrowLeft className="h-4 w-4 text-card-foreground" />
            </button>
          )}
          <div className="flex items-center gap-0.5 border-r border-border pr-2 mr-2">
            {tools.map((t) => {
              const Icon = t.icon
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTool(t.id)}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-lg transition-all",
                    activeTool === t.id ? "bg-accent text-card-foreground" : "text-muted-foreground hover:text-card-foreground hover:bg-accent/50"
                  )}
                  title={t.label}
                >
                  <Icon className="h-4 w-4" />
                </button>
              )
            })}
          </div>

          {activeTool === "text" && (
            <div className="flex items-center gap-1 border-r border-border pr-2 mr-2">
              <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><Bold className="h-3.5 w-3.5" /></button>
              <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><Italic className="h-3.5 w-3.5" /></button>
              <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><Underline className="h-3.5 w-3.5" /></button>
              <div className="w-px h-4 bg-border mx-1" />
              <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><AlignLeft className="h-3.5 w-3.5" /></button>
              <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><AlignCenter className="h-3.5 w-3.5" /></button>
              <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><AlignRight className="h-3.5 w-3.5" /></button>
            </div>
          )}

          <div className="flex items-center gap-0.5">
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><Undo2 className="h-3.5 w-3.5" /></button>
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><Redo2 className="h-3.5 w-3.5" /></button>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-0.5">
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent">
              <PanelLeft className="h-3.5 w-3.5" />
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><ZoomOut className="h-3.5 w-3.5" /></button>
            <span className="text-[11px] font-medium text-card-foreground tabular-nums w-10 text-center">100%</span>
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><ZoomIn className="h-3.5 w-3.5" /></button>
          </div>

          <div className="mx-2 h-4 w-px bg-border" />
          <Button variant="ghost" size="iconSm" onClick={handleSave} disabled={processing}><Save className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" size="iconSm" onClick={() => files.length > 0 && downloadResult(files[0].path).catch(() => {})}><Download className="h-3.5 w-3.5" /></Button>
        </div>
      )}

      <div className="flex h-full items-center justify-center">
        {files.length === 0 ? (
          <div
            onClick={handleFile}
            className="flex flex-col items-center gap-4 p-12 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-foreground/30 transition-colors"
          >
              <Upload className="h-12 w-12 text-muted-foreground/30" />
              <div className="text-center">
                <p className="text-base font-bold text-card-foreground">Drop your PDF here to start editing</p>
                <p className="text-sm text-muted-foreground/70 mt-1.5">or click the button below to browse</p>
              </div>
              <Button size="lg" className="gap-2.5 mt-4 px-6 shadow-sm" onClick={handleFile}>
                <Upload className="h-4 w-4" />Select Files
              </Button>
          </div>
        ) : (
          <div className="flex flex-1 h-full overflow-hidden">
            {showThumbnails && (
              <div className="w-48 shrink-0 border-r border-border bg-card overflow-y-auto p-2">
                <div className="flex items-center justify-center h-full">
                  <p className="text-xs text-muted-foreground/60">PDF loaded — ready for editing</p>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-auto bg-muted/30">
              <div className="flex flex-col items-center py-8 px-4">
                <div className="w-full max-w-3xl">
                  {processing && (
                    <div className="rounded-xl border border-border bg-card p-4 mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-card-foreground">Saving...</span>
                        <span className="text-xs text-muted-foreground tabular-nums">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                    </div>
                  )}

                  {result && (
                    <div className={cn("rounded-xl border p-4 mb-4", result.success ? "border-foreground/20 bg-card" : "border-destructive/20 bg-card")}>
                      <div className="flex items-start gap-3">
                        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", result.success ? "bg-foreground text-background" : "bg-destructive/10 text-destructive")}>
                          {result.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>
                            {result.success ? "Saved" : "Save Failed"}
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

                  <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-2 border-b border-border">
                      <span className="text-xs font-medium text-card-foreground">Edit mode — {activeTool === "select" ? "Select" : activeTool === "text" ? "Add Text" : activeTool === "image" ? "Add Image" : "Add Shape"}</span>
                      <Badge variant="outline" className="text-[9px]">Page 1 of ?</Badge>
                    </div>
                    <div className="relative bg-white" style={{ minHeight: 700 }}>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-sm text-card-foreground/20">PDF canvas — click to edit</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-56 shrink-0 border-l border-border bg-card overflow-y-auto p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Properties</p>
              {activeTool === "text" && (
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Font Size</p>
                    <input type="range" min="8" max="72" defaultValue="14" className="w-full" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Color</p>
                    <div className="flex gap-1.5">
                      {["#000000", "#333333", "#666666", "#999999", "#FFFFFF"].map((c) => (
                        <button key={c} className="h-6 w-6 rounded-lg border border-border" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Opacity</p>
                    <input type="range" min="0" max="100" defaultValue="100" className="w-full" />
                  </div>
                </div>
              )}
              {activeTool === "select" && (
                <p className="text-[10px] text-muted-foreground/60">Select an element to edit its properties</p>
              )}
              {activeTool === "image" && (
                <div className="rounded-xl border-2 border-dashed border-border p-6 text-center cursor-pointer hover:border-ring/30 transition-colors">
                  <Image className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                  <p className="text-[10px] text-muted-foreground">Upload image</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
