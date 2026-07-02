import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  Columns2, ArrowLeft, FileText, Upload,
  ZoomIn, ZoomOut, ArrowUpDown, Download, FolderOpen,
  AlertCircle, CheckCircle2
} from "lucide-react"
import { openFileDialog, validateFiles } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

export function ComparePdf({ onBack }: { onBack?: () => void }) {
  const [leftFile, setLeftFile] = useState<{ name: string; path: string; pages: number } | null>(null)
  const [rightFile, setRightFile] = useState<{ name: string; path: string; pages: number } | null>(null)
  const [diffMode, setDiffMode] = useState<"visual" | "text">("text")
  const [zoom, setZoom] = useState(75)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)

  const selectFile = useCallback(async (side: "left" | "right") => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: false, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, [], ["pdf"])
    if (valid.length > 0) {
      const file = { name: valid[0].name, path: valid[0].path, pages: 1 }
      if (side === "left") setLeftFile(file)
      else setRightFile(file)
    }
  }, [])

  const handleCompare = async () => {
    if (!leftFile || !rightFile) return
    setProcessing(true); setProgress(0); setResult(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 20, 90)), 300)
    try {
      const res = await invoke<ToolResult>("compare_pdf", {
        left: leftFile.path,
        right: rightFile.path,
      })
      clearInterval(interval)
      setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4 text-card-foreground" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><Columns2 className="h-4 w-4 text-card-foreground" /></div>
        <div>
          <h1 className="text-sm font-bold text-card-foreground">Compare PDF</h1>
          <p className="text-xs text-muted-foreground">Find differences between two PDF documents</p>
        </div>
        <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5 ml-4">
          {(["text", "visual"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setDiffMode(mode)}
              className={cn("rounded-md px-3 py-1 text-[11px] font-medium capitalize transition-all", diffMode === mode ? "bg-secondary text-card-foreground shadow-sm" : "text-muted-foreground")}
            >{mode === "visual" ? "Visual Diff" : "Text Diff"}</button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col border-r border-border">
          <div className="flex items-center justify-between h-10 px-3 border-b border-border bg-card shrink-0">
            <div className="flex items-center gap-2">
              {leftFile ? (
                <><FileText className="h-3.5 w-3.5 text-card-foreground" /><span className="text-xs font-medium text-card-foreground">{leftFile.name}</span><Badge variant="outline" className="text-[8px]">{leftFile.pages}p</Badge></>
              ) : (
                <span className="text-xs text-muted-foreground/60">No file selected</span>
              )}
            </div>
            <Button variant="ghost" size="iconSm" onClick={() => selectFile("left")}><Upload className="h-3.5 w-3.5" /></Button>
          </div>
          <div className="flex-1 bg-muted/30 flex items-center justify-center overflow-hidden">
            <div className="text-center">
              <FileText className="h-12 w-12 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground/60">Original (v1)</p>
              <button onClick={() => selectFile("left")} className="mt-3 text-xs text-muted-foreground/50 hover:text-card-foreground underline">Browse...</button>
            </div>
          </div>
        </div>

        <div className="w-12 shrink-0 bg-card border-r border-l border-border flex items-center justify-center">
          <div className="flex flex-col items-center gap-1 text-muted-foreground/40">
            <ArrowUpDown className="h-4 w-4" />
            <span className="text-[8px] uppercase tracking-wider">Diff</span>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between h-10 px-3 border-b border-border bg-card shrink-0">
            <div className="flex items-center gap-2">
              {rightFile ? (
                <><FileText className="h-3.5 w-3.5 text-card-foreground" /><span className="text-xs font-medium text-card-foreground">{rightFile.name}</span><Badge variant="outline" className="text-[8px]">{rightFile.pages}p</Badge></>
              ) : (
                <span className="text-xs text-muted-foreground/60">No file selected</span>
              )}
            </div>
            <Button variant="ghost" size="iconSm" onClick={() => selectFile("right")}><Upload className="h-3.5 w-3.5" /></Button>
          </div>
          <div className="flex-1 bg-muted/30 flex items-center justify-center overflow-hidden">
            <div className="text-center">
              <FileText className="h-12 w-12 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground/60">Modified (v2)</p>
              <button onClick={() => selectFile("right")} className="mt-3 text-xs text-muted-foreground/50 hover:text-card-foreground underline">Browse...</button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button onClick={() => setZoom((z) => Math.max(z - 10, 25))} className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><ZoomOut className="h-3.5 w-3.5" /></button>
            <span className="text-[11px] text-card-foreground tabular-nums w-10 text-center">{zoom}%</span>
            <button onClick={() => setZoom((z) => Math.min(z + 10, 500))} className="flex h-7 w-7 items-center justify-center rounded hover:bg-accent"><ZoomIn className="h-3.5 w-3.5" /></button>
          </div>
          {result && (
            <div className={cn("flex items-center gap-2 text-[11px]", result.success ? "text-card-foreground" : "text-destructive")}>
              {result.success ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
              <span>{result.message}</span>
            </div>
          )}
          {result?.success && result.outputPath && (
            <div className="flex items-center gap-1">
              <Button variant="outline" size="xs" onClick={() => downloadResult(result.outputPath!)}><Download className="h-3 w-3" />Download Diff</Button>
              <Button variant="outline" size="xs" onClick={() => openResultFolder(result.outputPath!)}><FolderOpen className="h-3 w-3" />Open Folder</Button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {processing && <Progress value={progress} className="h-1.5 w-32" />}
          <Button variant="default" size="lg" disabled={!leftFile || !rightFile || processing} onClick={handleCompare} className="gap-2 px-6">
            {processing ? "Comparing..." : <><Columns2 className="h-4 w-4" />Compare PDF</>}
          </Button>
        </div>
      </div>
    </div>
  )
}
