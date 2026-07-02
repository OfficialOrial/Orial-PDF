import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { invoke } from "@tauri-apps/api/core"
import { FileUpload } from "@/components/file-upload"
import {
  Scissors, FileText, CheckCircle2,
  Download, ArrowLeft, AlertCircle
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

export function SplitPdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<"range" | "every" | "custom">("range")
  const [range, setRange] = useState("1-2, 3-4, 5-6")
  const [everyPages, setEveryPages] = useState(2)
  const [customPages, setCustomPages] = useState("2, 5, 7")

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const ranges = mode === "custom" ? customPages : range
      const pageCount = mode === "every" ? everyPages : 0
      const res = await invoke<ToolResult>("split_pdf", { input: files[0].path, mode, ranges, pageCount })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, mode, range, everyPages, customPages])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && (
          <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent transition-colors">
            <ArrowLeft className="h-4 w-4 text-card-foreground" />
          </button>
        )}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
          <Scissors className="h-4 w-4 text-card-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-card-foreground">Split PDF</h1>
          <p className="text-xs text-muted-foreground">Split a PDF into separate pages or groups</p>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <FileUpload
              accept=".pdf"
              multiple={false}
              title="Split PDF"
              description="Split a PDF into separate pages or groups"
              icon={Scissors}
              hideHeader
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
              <div className="p-4 border-b border-border">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Split Method</p>
                <div className="space-y-2">
                  {[
                    { id: "range", label: "Page Ranges", desc: "1-5, 6-12" },
                    { id: "every", label: "Every N Pages", desc: "Split every 2 pages" },
                    { id: "custom", label: "Custom Split", desc: "After each marked page" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.id as typeof mode)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all",
                        mode === m.id ? "border-ring/30 bg-accent" : "border-border/60 hover:border-ring/20 hover:bg-accent/50"
                      )}
                    >
                      <div className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all",
                        mode === m.id ? "border-foreground" : "border-muted-foreground/30"
                      )}>
                        {mode === m.id && <div className="h-3 w-3 rounded-full bg-foreground" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-card-foreground">{m.label}</p>
                        <p className="text-[10px] text-muted-foreground">{m.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4">
                <div className="rounded-xl border border-border/60 bg-background p-3 mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-card-foreground" />
                    <span className="text-xs font-bold text-card-foreground truncate flex-1">{files[0]?.name}</span>
                  </div>
                </div>

                {mode === "range" && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Page ranges (comma-separated)</p>
                    <input
                      type="text"
                      value={range}
                      onChange={(e) => setRange(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1.5">Example: 1-5, 6-12, 13-24</p>
                  </div>
                )}
                {mode === "every" && (
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Pages per split</p>
                      <input
                        type="number"
                        value={everyPages}
                        onChange={(e) => setEveryPages(parseInt(e.target.value) || 1)}
                        min={1}
                        className="w-20 rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    </div>
                  </div>
                )}
                {mode === "custom" && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Split after these pages (comma-separated)</p>
                    <input
                      type="text"
                      value={customPages}
                      onChange={(e) => setCustomPages(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-mono text-card-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1.5">Example: <span className="font-mono">2, 5, 7</span> splits after pages 2, 5, and 7</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Splitting PDF...</span>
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
                        {result.success ? "Split Complete" : "Failed"}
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
                  <Scissors className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready to split</p>
                  <p className="text-xs mt-1">Click "Split PDF" to start</p>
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
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Splitting...</> : <><Scissors className="h-4 w-4" />Split PDF</>}
          </Button>
        </div>
      )}
    </div>
  )
}
