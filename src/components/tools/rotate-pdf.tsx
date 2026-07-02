import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  RotateCcw, ArrowLeft, FileText,
  RotateCw, RefreshCw, Upload, CheckCircle2, Download, AlertCircle, FolderOpen
} from "lucide-react"
import { openFileDialog, validateFiles, type FileInfo } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

type Rotation = 0 | 90 | 180 | 270

export function RotatePdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [selectedAngle, setSelectedAngle] = useState<Rotation>(90)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: false, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, [], ["pdf"])
    if (valid.length > 0) setFiles(valid.slice(0, 1))
  }, [])

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("rotate_pdf", { input: files[0].path, degrees: selectedAngle })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, selectedAngle])

  const angles: { value: Rotation; label: string; icon: any }[] = [
    { value: 90, label: "90° Right", icon: RotateCw },
    { value: 180, label: "180°", icon: RefreshCw },
    { value: 270, label: "90° Left", icon: RotateCcw },
  ]

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><RotateCcw className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">Rotate PDF</h1><p className="text-xs text-muted-foreground">Rotate all pages of your PDF</p></div>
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
            <div className="w-72 shrink-0 border-r border-border bg-card overflow-y-auto p-4">
              <div className="rounded-xl border border-border/60 bg-background p-3 mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-card-foreground" />
                  <span className="text-xs font-bold text-card-foreground truncate flex-1">{files[0].name}</span>
                </div>
              </div>

              <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Rotation Angle</p>
              <div className="space-y-2">
                {angles.map((a) => {
                  const Icon = a.icon
                  return (
                    <button
                      key={a.value}
                      onClick={() => setSelectedAngle(a.value)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                        selectedAngle === a.value ? "border-ring/30 bg-accent" : "border-border/60 hover:border-ring/20 hover:bg-accent/50"
                      )}
                    >
                      <div className={cn("flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all", selectedAngle === a.value ? "border-foreground" : "border-muted-foreground/30")}>
                        {selectedAngle === a.value && <div className="h-3 w-3 rounded-full bg-foreground" />}
                      </div>
                      <Icon className={cn("h-4 w-4", selectedAngle === a.value ? "text-card-foreground" : "text-muted-foreground")} />
                      <span className="text-xs font-bold text-card-foreground">{a.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Rotating PDF...</span>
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
                        {result.success ? "Rotation Complete" : "Failed"}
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
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <RotateCcw className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready to rotate</p>
                  <p className="text-xs mt-1">Click "Rotate PDF" to apply the rotation</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
          <button onClick={() => { setFiles([]); setResult(null); setError(null) }} className="text-xs text-muted-foreground/60 hover:text-card-foreground transition-colors">Clear</button>
          <Button variant="default" size="lg" disabled={processing} onClick={handleProcess} className="gap-2 px-6">
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Rotating...</> : <><RefreshCw className="h-4 w-4" />Rotate PDF</>}
          </Button>
        </div>
      )}
    </div>
  )
}
