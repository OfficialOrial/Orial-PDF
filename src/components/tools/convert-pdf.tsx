import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { FileUpload } from "@/components/file-upload"
import {
  FileImage, ArrowLeft, FileText, CheckCircle2,
  Download, AlertCircle, FolderOpen
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

const FORMAT_MAP: Record<string, { label: string; format: string }> = {
  docx: { label: "Word (.docx)", format: "docx" },
  pptx: { label: "PowerPoint (.pptx)", format: "pptx" },
  xlsx: { label: "Excel (.xlsx)", format: "xlsx" },
  html: { label: "HTML (.html)", format: "html" },
  xml: { label: "XML (.xml)", format: "xml" },
  csv: { label: "CSV (.csv)", format: "csv" },
  markdown: { label: "Markdown (.md)", format: "markdown" },
  tiff: { label: "TIFF (.tiff)", format: "tiff" },
  txt: { label: "Text (.txt)", format: "text" },
  epub: { label: "EPUB (.epub)", format: "epub" },
}

export function ConvertPdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [format, setFormat] = useState("docx")

  const formatOptions = Object.entries(FORMAT_MAP).map(([id, opt]) => ({ id, label: opt.label, supported: true }))

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    const fmt = FORMAT_MAP[format]?.format || "docx"
    try {
      const res = await invoke<ToolResult>("convert_pdf_file", { input: files[0].path, format: fmt })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, format])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><FileImage className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">Convert PDF</h1><p className="text-xs text-muted-foreground">Convert PDF to other formats</p></div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <FileUpload
              hideHeader
              accept=".pdf"
              multiple={false}
              title="Convert PDF"
              description="Convert PDF to other formats"
              icon={FileImage}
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
              <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Output Format</p>
              <div className="space-y-1.5">
                {formatOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setFormat(opt.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all",
                      format === opt.id ? "border-ring/30 bg-accent" : "border-border/60 hover:border-ring/20 hover:bg-accent/50"
                    )}
                  >
                    <div className={cn("flex h-5 w-5 items-center justify-center rounded-full border-2", format === opt.id ? "border-foreground" : "border-muted-foreground/30")}>
                      {format === opt.id && <div className="h-2.5 w-2.5 rounded-full bg-foreground" />}
                    </div>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-bold text-card-foreground">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Converting...</span>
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
                      <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>{result.success ? "Conversion Complete" : "Failed"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{result.message}</p>
                      {result.success && result.outputPath && (
                        <div className="flex items-center gap-2 mt-3">
                          <Button size="xs" onClick={() => downloadResult(result.outputPath!)}><Download className="h-3.5 w-3.5" />Download</Button>
                          <Button variant="outline" size="xs" onClick={() => openResultFolder(result.outputPath!)}><FolderOpen className="h-3.5 w-3.5" />Open Folder</Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!processing && !result && !error && (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <FileImage className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready to convert</p>
                  <p className="text-xs mt-1">Click "Convert to {FORMAT_MAP[format]?.label || format.toUpperCase()}" to start</p>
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
            {processing ? "Converting..." : <><FileImage className="h-4 w-4" />Convert to {FORMAT_MAP[format]?.label || format.toUpperCase()}</>}
          </Button>
        </div>
      )}
    </div>
  )
}
