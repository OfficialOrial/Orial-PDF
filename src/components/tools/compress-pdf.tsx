import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { invoke } from "@tauri-apps/api/core"
import { FileUpload } from "@/components/file-upload"
import {
  Shrink, FileText, CheckCircle2,
  Download, ArrowLeft, AlertCircle
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import { downloadResult, openResultFolder, type ToolResult } from "@/lib/types"

const levels = [
  { id: "low", label: "Low", desc: "Maximum quality" },
  { id: "medium", label: "Medium", desc: "Balanced" },
  { id: "high", label: "High", desc: "Smallest size" },
]

export function CompressPdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedLevel, setSelectedLevel] = useState("medium")

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 10, 90)), 200)
    try {
      const res = await invoke<ToolResult>("compress_pdf", { input: files[0].path, level: selectedLevel })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, selectedLevel])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4 text-card-foreground" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><Shrink className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">Compress PDF</h1><p className="text-xs text-muted-foreground">Reduce file size while preserving quality</p></div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <FileUpload
              hideHeader
              accept=".pdf"
              multiple={false}
              title="Compress PDF"
              description="Reduce file size while preserving quality"
              icon={Shrink}
              processing={processing}
              progress={progress}
              result={result}
              error={error}
              files={files}
              onFilesChange={setFiles}
              onProcess={handleProcess}
            />
          </div>
        ) : (
          <>
            <div className="w-72 shrink-0 border-r border-border bg-card overflow-y-auto p-4">
              <div className="rounded-xl border border-border/60 bg-background p-3 mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-card-foreground" />
                  <span className="text-xs font-medium text-card-foreground truncate flex-1">{files[0]?.name}</span>
                </div>
              </div>
              <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Compression Level</p>
              <div className="space-y-2">
                {levels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setSelectedLevel(level.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                      selectedLevel === level.id ? "border-ring/30 bg-accent" : "border-border/60 hover:border-ring/20 hover:bg-accent/50"
                    )}
                  >
                    <div className={cn("flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all", selectedLevel === level.id ? "border-foreground" : "border-muted-foreground/30")}>
                      {selectedLevel === level.id && <div className="h-3 w-3 rounded-full bg-foreground" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-card-foreground">{level.label}</p>
                      <p className="text-[10px] text-muted-foreground">{level.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Compressing...</span>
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
                      <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>{result.success ? "Compression Complete" : "Failed"}</p>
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
                  <Shrink className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready to compress</p>
                  <p className="text-xs mt-1">Click "Compress PDF" to start</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex items-center justify-end border-t border-border bg-card px-6 py-3 shrink-0">
          <button onClick={() => { setFiles([]); setResult(null); setError(null) }} className="text-xs text-muted-foreground/60 hover:text-card-foreground mr-4">Clear</button>
          <Button variant="default" size="lg" disabled={processing} onClick={handleProcess} className="gap-2 px-6">
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Compressing...</> : <><Shrink className="h-4 w-4" />Compress PDF</>}
          </Button>
        </div>
      )}
    </div>
  )
}
