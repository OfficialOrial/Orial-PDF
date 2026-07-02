import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { FileUpload } from "@/components/file-upload"
import {
  FileSearch, ArrowLeft, FileText, CheckCircle2,
  Download, AlertCircle, FolderOpen
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

const languages = [
  { id: "eng", label: "English" },
  { id: "fra", label: "French" },
  { id: "deu", label: "German" },
  { id: "spa", label: "Spanish" },
  { id: "ita", label: "Italian" },
  { id: "por", label: "Portuguese" },
  { id: "nld", label: "Dutch" },
  { id: "jpn", label: "Japanese" },
  { id: "zho", label: "Chinese (Simplified)" },
  { id: "rus", label: "Russian" },
]

const ocrTypes = [
  { id: "force-ocr", label: "Force OCR" },
  { id: "skip-text", label: "Skip text pages" },
  { id: "auto", label: "Auto detect" },
]

export function OcrPdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState("eng")
  const [ocrType, setOcrType] = useState("force-ocr")
  const [deskew, setDeskew] = useState(false)
  const [clean, setClean] = useState(false)

  const handleProcess = useCallback(async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 8, 90)), 200)
    try {
      const res = await invoke<ToolResult>("ocr_pdf", { input: files[0].path, language, ocrType, deskew, clean })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, language, ocrType, deskew, clean])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><FileSearch className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">OCR PDF</h1><p className="text-xs text-muted-foreground">Extract text from scanned documents</p></div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <FileUpload
              hideHeader
              accept=".pdf"
              multiple={false}
              title="OCR PDF"
              description="Extract text from scanned documents"
              icon={FileSearch}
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
            <div className="w-72 shrink-0 border-r border-border bg-card overflow-y-auto p-4 space-y-6">
              <div>
                <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Language</p>
                <div className="space-y-1.5">
                  {languages.map((lang) => (
                    <button
                      key={lang.id}
                      onClick={() => setLanguage(lang.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all",
                        language === lang.id ? "bg-accent text-accent-foreground" : "text-card-foreground/70 hover:bg-accent/50"
                      )}
                    >
                      <div className={cn("flex h-4 w-4 items-center justify-center rounded-full border", language === lang.id ? "border-foreground bg-foreground" : "border-muted-foreground/30")}>
                        {language === lang.id && <div className="h-1.5 w-1.5 rounded-full bg-background" />}
                      </div>
                      <span className="text-xs font-bold">{lang.label}</span>
                      <span className="text-[9px] text-muted-foreground ml-auto uppercase">{lang.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">OCR Mode</p>
                <div className="space-y-1">
                  {ocrTypes.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setOcrType(t.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all",
                        ocrType === t.id ? "bg-accent text-accent-foreground" : "text-card-foreground/70 hover:bg-accent/50"
                      )}
                    >
                      <div className={cn("flex h-4 w-4 items-center justify-center rounded-full border", ocrType === t.id ? "border-foreground bg-foreground" : "border-muted-foreground/30")}>
                        {ocrType === t.id && <div className="h-1.5 w-1.5 rounded-full bg-background" />}
                      </div>
                      <span className="text-xs font-bold">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Preprocessing</p>
                <label className="flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer hover:bg-accent/50">
                  <input type="checkbox" checked={deskew} onChange={(e) => setDeskew(e.target.checked)} className="h-4 w-4 rounded border-border bg-card accent-foreground" />
                  <span className="text-xs font-medium text-card-foreground/80">Deskew</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer hover:bg-accent/50">
                  <input type="checkbox" checked={clean} onChange={(e) => setClean(e.target.checked)} className="h-4 w-4 rounded border-border bg-card accent-foreground" />
                  <span className="text-xs font-medium text-card-foreground/80">Clean</span>
                </label>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Processing OCR...</span>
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
                      <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>{result.success ? "OCR Complete" : "OCR Failed"}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{result.message}</p>
                      {result.success && (
                        <div className="flex items-center gap-2 mt-3">
                          <Button size="xs" onClick={() => result.outputPath && downloadResult(result.outputPath)}><Download className="h-3.5 w-3.5" />Download</Button>
                          <Button variant="outline" size="xs" onClick={() => result.outputPath && openResultFolder(result.outputPath)}><FolderOpen className="h-3.5 w-3.5" />Open Folder</Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!processing && !result && !error && (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <FileSearch className="h-12 w-12 mb-3 opacity-20" />
                  <p className="text-sm font-medium text-card-foreground">Ready for OCR</p>
                  <p className="text-xs mt-1">Click "OCR PDF" to start</p>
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
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Processing...</> : <><FileSearch className="h-4 w-4" />OCR PDF</>}
          </Button>
        </div>
      )}
    </div>
  )
}
