import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { invoke } from "@tauri-apps/api/core"
import { FileUpload } from "@/components/file-upload"
import {
  FileSymlink, FileText, CheckCircle2,
  Download, ArrowLeft, AlertCircle
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

export function ExtractPages({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pageNumbers, setPageNumbers] = useState("1,3,5")

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("extract_pages", { input: files[0].path, pageNumbers })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, pageNumbers])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && (
          <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent transition-colors">
            <ArrowLeft className="h-4 w-4 text-card-foreground" />
          </button>
        )}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
          <FileSymlink className="h-4 w-4 text-card-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-card-foreground">Extract Pages</h1>
          <p className="text-xs text-muted-foreground">Extract selected pages into a new PDF</p>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <FileUpload
              hideHeader
              accept=".pdf"
              multiple={false}
              title="Extract Pages"
              description="Extract selected pages into a new PDF"
              icon={FileSymlink}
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
            <div className="w-80 shrink-0 border-r border-border bg-card overflow-y-auto">
              <div className="p-4">
                <div className="rounded-xl border border-border/60 bg-background p-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-card-foreground" />
                    <span className="text-xs font-bold text-card-foreground truncate flex-1">{files[0]?.name}</span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2">Page numbers to extract</p>
                  <input
                    type="text"
                    value={pageNumbers}
                    onChange={(e) => setPageNumbers(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1.5">
                    Example: <span className="font-mono">1,3,5-8</span> extracts pages 1, 3, 5, 6, 7, 8
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Extracting pages...</span>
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
                        {result.success ? "Extraction Complete" : "Failed"}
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
                  <FileSymlink className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready to extract</p>
                  <p className="text-xs mt-1">Click "Extract Pages" to start</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
          <button onClick={() => { setFiles([]); setResult(null); setError(null) }} className="text-xs text-muted-foreground/60 hover:text-card-foreground">Clear</button>
          <Button variant="default" size="lg" disabled={processing} onClick={handleProcess} className="gap-2 px-6">
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Extracting...</> : <><FileSymlink className="h-4 w-4" />Extract Pages</>}
          </Button>
        </div>
      )}
    </div>
  )
}
