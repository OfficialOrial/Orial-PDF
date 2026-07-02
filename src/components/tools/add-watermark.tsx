import { useState, useCallback, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { FileUpload } from "@/components/file-upload"
import {
  FileSignature, FileText, CheckCircle2,
  Download, ArrowLeft, AlertCircle
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"
import { readFile } from "@tauri-apps/plugin-fs"

export function AddWatermark({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [watermarkText, setWatermarkText] = useState("Draft")
  const [fontSize, setFontSize] = useState(48)
  const [opacity, setOpacity] = useState(0.3)
  const [rotation, setRotation] = useState(-45)
  const [fileUrl, setFileUrl] = useState<string | null>(null)
  const blobRef = useRef<string | null>(null)

  useEffect(() => {
    let active = true
    if (files.length > 0) {
      readFile(files[0].path)
        .then((data) => {
          if (!active) return
          const blob = new Blob([data], { type: "application/pdf" })
          const url = URL.createObjectURL(blob)
          if (blobRef.current) URL.revokeObjectURL(blobRef.current)
          blobRef.current = url
          setFileUrl(url)
        })
        .catch(() => setFileUrl(null))
    } else {
      if (blobRef.current) { URL.revokeObjectURL(blobRef.current); blobRef.current = null }
      setFileUrl(null)
    }
    return () => {
      active = false
      if (blobRef.current) { URL.revokeObjectURL(blobRef.current) }
    }
  }, [files])

  const handleProcess = useCallback(async () => {
    if (files.length === 0 || !watermarkText.trim()) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("add_watermark", {
        input: files[0].path,
        text: watermarkText,
        fontSize,
        opacity,
        rotation,
      })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, watermarkText, fontSize, opacity, rotation])

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border px-6 py-3 shrink-0">
        {onBack && <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4" /></button>}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><FileSignature className="h-4 w-4 text-card-foreground" /></div>
        <div><h1 className="text-sm font-bold text-card-foreground">Add Watermark</h1><p className="text-xs text-muted-foreground">Add text watermark to PDF pages</p></div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {files.length === 0 ? (
          <div className="flex-1 flex items-center justify-center bg-muted/30">
            <FileUpload
              hideHeader
              accept=".pdf"
              multiple={false}
              title="Add Watermark"
              description="Add text or image watermark to PDF"
              icon={FileSignature}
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
                  <span className="text-xs font-bold text-card-foreground truncate flex-1">{files[0]?.name}</span>
                </div>
              </div>

              <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-wider">Watermark Text</p>
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                placeholder="Enter watermark text"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-xs text-card-foreground placeholder-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-ring mb-5"
              />

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Font Size</span>
                    <span className="text-[10px] font-mono text-card-foreground tabular-nums">{fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="200"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className="w-full h-1.5 rounded-full appearance-none bg-border accent-foreground cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Opacity</span>
                    <span className="text-[10px] font-mono text-card-foreground tabular-nums">{Math.round(opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(opacity * 100)}
                    onChange={(e) => setOpacity(Number(e.target.value) / 100)}
                    className="w-full h-1.5 rounded-full appearance-none bg-border accent-foreground cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Rotation</span>
                    <span className="text-[10px] font-mono text-card-foreground tabular-nums">{rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min="-90"
                    max="90"
                    value={rotation}
                    onChange={(e) => setRotation(Number(e.target.value))}
                    className="w-full h-1.5 rounded-full appearance-none bg-border accent-foreground cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              {processing && (
                <div className="rounded-xl border border-border bg-card p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-card-foreground">Applying watermark...</span>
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
                      <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>{result.success ? "Watermark Applied" : "Failed"}</p>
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
                <div className="h-full flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-muted-foreground">Preview</p>
                    <p className="text-[10px] text-muted-foreground/60">Watermark overlay shown in real-time</p>
                  </div>

                  <div className="flex-1 min-h-0 relative rounded-xl border border-border bg-card/50 overflow-hidden">
                    {fileUrl ? (
                      <>
                        <embed
                          src={fileUrl}
                          type="application/pdf"
                          className="absolute inset-0 w-full h-full"
                        />
                        <div
                          className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
                          style={{ opacity }}
                        >
                          <span
                            style={{
                              transform: `rotate(${rotation}deg)`,
                              fontSize: `${fontSize * 1.6}px`,
                              fontWeight: 700,
                              fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif",
                              color: "#d3d3d3",
                              whiteSpace: "nowrap",
                              userSelect: "none",
                              textShadow: "0 0 2px rgba(0,0,0,0.1)",
                              letterSpacing: "0.1em",
                              lineHeight: 1,
                            }}
                          >
                            {watermarkText}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                        Loading PDF preview...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex items-center justify-end border-t border-border bg-card px-6 py-3 shrink-0">
          <button onClick={() => { setFiles([]); setResult(null); setError(null); if (blobRef.current) { URL.revokeObjectURL(blobRef.current); blobRef.current = null }; setFileUrl(null) }} className="text-xs text-muted-foreground/60 hover:text-card-foreground mr-4">Clear</button>
          <Button variant="default" size="lg" disabled={processing || !watermarkText.trim()} onClick={handleProcess} className="gap-2 px-6">
            {processing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Applying...</> : <><FileSignature className="h-4 w-4" />Apply Watermark</>}
          </Button>
        </div>
      )}
    </div>
  )
}