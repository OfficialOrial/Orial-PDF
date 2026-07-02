import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import {
  PenSquare, ArrowLeft, FileText, CheckCircle2, MousePointer2,
  RotateCcw, Undo2, Upload, Type, Image, Grid3x3,
  Download, AlertCircle, FolderOpen
} from "lucide-react"
import { openFileDialog, validateFiles } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"
import type { FileInfo } from "@/lib/file-upload"

export function SignPdf({ onBack }: { onBack?: () => void }) {
  const [activeTab, setActiveTab] = useState<"draw" | "type" | "upload">("draw")
  const [pdfFile, setPdfFile] = useState<{ name: string; path: string } | null>(null)
  const [typedText, setTypedText] = useState("")
  const [selectedFont, setSelectedFont] = useState("var(--font-sans)")
  const [placement, setPlacement] = useState<string | null>(null)
  const [pageRange, setPageRange] = useState("all")
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)

  const handleOpenPdf = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: false, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, [], ["pdf"])
    if (valid.length > 0) setPdfFile({ name: valid[0].name, path: valid[0].path })
  }, [])

  const signatureText = activeTab === "type" ? typedText : activeTab === "upload" ? "Signature" : "Signed"
  const hasSignature = activeTab === "type" ? typedText.trim().length > 0 : true

  const handleApplySignature = async () => {
    if (!pdfFile || !hasSignature) return
    setProcessing(true); setProgress(0); setResult(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("add_watermark", {
        input: pdfFile.path,
        text: signatureText,
        fontSize: 36,
        opacity: 0.6,
        rotation: 0,
      })
      clearInterval(interval); setProgress(100)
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
        {onBack && (
          <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><ArrowLeft className="h-4 w-4 text-card-foreground" /></button>
        )}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary"><PenSquare className="h-4 w-4 text-card-foreground" /></div>
        <div className="flex-1">
          <h1 className="text-sm font-bold text-card-foreground">Sign PDF</h1>
          <p className="text-xs text-muted-foreground">Add signatures to your documents</p>
        </div>
        <Button variant="outline" size="xs" onClick={handleOpenPdf}>
          <Upload className="h-3.5 w-3.5" />{pdfFile ? "Change PDF" : "Open PDF"}
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Signature creation */}
        <div className="w-80 shrink-0 border-r border-border bg-card overflow-y-auto">
          <div className="p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Create Signature</p>
            <div className="flex gap-0.5 rounded-lg border border-border bg-card p-0.5 mb-4">
              {[
                { id: "draw" as const, icon: MousePointer2, label: "Draw" },
                { id: "type" as const, icon: Type, label: "Type" },
                { id: "upload" as const, icon: Image, label: "Image" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-medium capitalize transition-all",
                    activeTab === tab.id ? "bg-secondary text-card-foreground shadow-sm" : "text-muted-foreground hover:text-card-foreground"
                  )}
                >
                  <tab.icon className="h-3.5 w-3.5" />{tab.label}
                </button>
              ))}
            </div>

            {activeTab === "draw" && (
              <div>
                <div className="rounded-xl border-2 border-dashed border-border bg-background h-40 flex items-center justify-center mb-3 cursor-crosshair">
                  <div className="flex flex-col items-center text-muted-foreground">
                    <MousePointer2 className="h-8 w-8 mb-2 opacity-30" />
                    <p className="text-xs">Click and drag to draw</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="xs"><Undo2 className="h-3 w-3" />Undo</Button>
                  <Button variant="outline" size="xs"><RotateCcw className="h-3 w-3" />Clear</Button>
                </div>
              </div>
            )}

            {activeTab === "type" && (
              <div>
                <input
                  type="text"
                  value={typedText}
                  onChange={(e) => setTypedText(e.target.value)}
                  placeholder="Type your signature"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-lg text-card-foreground placeholder-muted-foreground/30 focus:outline-none focus:ring-1 focus:ring-ring mb-3"
                  style={{ fontFamily: selectedFont }}
                />
                <p className="text-[10px] text-muted-foreground/60 mb-2">Font style</p>
                <div className="flex gap-2">
                  {[
                    { value: "var(--font-sans)", label: "Sans" },
                    { value: "serif", label: "Serif" },
                    { value: "cursive", label: "Cursive" },
                  ].map((font) => (
                    <button
                      key={font.value}
                      onClick={() => setSelectedFont(font.value)}
                      className={cn(
                        "flex-1 rounded-lg border px-3 py-2 text-sm transition-all",
                        selectedFont === font.value
                          ? "border-ring/30 bg-accent text-card-foreground"
                          : "border-border text-muted-foreground hover:bg-accent"
                      )}
                      style={{ fontFamily: font.value }}
                    >
                      Aa
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "upload" && (
              <div className="rounded-xl border-2 border-dashed border-border p-8 text-center hover:border-ring/30 transition-colors cursor-pointer">
                <Image className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
                <p className="text-xs text-muted-foreground">Upload signature image</p>
                <p className="text-[10px] text-muted-foreground/50 mt-1">PNG, JPG — transparent background</p>
                <Button variant="outline" size="xs" className="mt-4">
                  <Upload className="h-3 w-3" />Browse
                </Button>
              </div>
            )}

            <Button
              variant="default"
              size="sm"
              className="w-full mt-4 gap-1.5 text-xs h-8 shadow-sm"
              disabled={!hasSignature}
              onClick={() => setPlacement(placement || "bottom-right")}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />Use Signature
            </Button>
          </div>

          {/* Placement presets */}
          <div className="border-t border-border p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Placement</p>
            <div className="space-y-1.5">
              {[
                { id: "bottom-left", icon: Grid3x3, label: "Bottom Left" },
                { id: "bottom-right", icon: Grid3x3, label: "Bottom Right" },
                { id: "top-left", icon: Grid3x3, label: "Top Left" },
                { id: "top-right", icon: Grid3x3, label: "Top Right" },
                { id: "custom", icon: MousePointer2, label: "Click to Place" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setPlacement(opt.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all",
                    placement === opt.id
                      ? "bg-accent text-accent-foreground"
                      : "text-card-foreground/70 hover:bg-accent/50"
                  )}
                >
                  <opt.icon className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-medium">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Page Range</p>
            <div className="flex gap-2">
              {["all", "current", "custom"].map((range) => (
                <button
                  key={range}
                  onClick={() => setPageRange(range)}
                  className={cn(
                    "flex-1 rounded-lg border px-2 py-1.5 text-[10px] font-medium capitalize transition-all",
                    pageRange === range
                      ? "border-ring/30 bg-accent text-accent-foreground"
                      : "border-border text-muted-foreground hover:bg-accent/50"
                  )}
                >
                  {range === "all" ? "All Pages" : range === "current" ? "Current" : "Range"}
                </button>
              ))}
            </div>
            {pageRange === "custom" && (
              <input
                type="text"
                placeholder="e.g. 1-3, 5, 7-9"
                className="w-full mt-2 rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-card-foreground placeholder-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-ring"
              />
            )}
          </div>
        </div>

        {/* Center: PDF preview */}
        <div className="flex-1 overflow-y-auto bg-muted/30">
          <div className="flex flex-col items-center py-8 px-4">
            {!pdfFile ? (
              <div
                onClick={handleOpenPdf}
                className="flex flex-col items-center gap-4 p-14 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-foreground/30 transition-colors max-w-md"
              >
                <Upload className="h-12 w-12 text-muted-foreground/30" />
                <div className="text-center">
                  <p className="text-base font-bold text-card-foreground">Open a PDF document</p>
                  <p className="text-sm text-muted-foreground/70 mt-1.5">Select a PDF to add your signature</p>
                </div>
                <Button size="lg" className="gap-2.5 mt-4 px-6 shadow-sm" onClick={handleOpenPdf}>
                  <Upload className="h-4 w-4" />Select Files
                </Button>
              </div>
            ) : (
              <div className="w-full max-w-2xl rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-muted/20">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-card-foreground" />
                    <span className="text-xs font-medium text-card-foreground">{pdfFile.name}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground/60 tabular-nums">Page 1 of 1</span>
                </div>
                <div className="bg-muted/20 flex items-center justify-center" style={{ minHeight: 500 }}>
                  <div className="text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mx-auto mb-3">
                      <FileText className="h-8 w-8 text-card-foreground/40" />
                    </div>
                    <p className="text-sm text-muted-foreground">Document loaded</p>
                    <p className="text-xs text-muted-foreground/50 mt-1">Create a signature and place it on the document</p>
                  </div>
                </div>
                {placement && (
                  <div className="absolute bottom-4 right-4 flex h-10 w-24 items-center justify-center rounded-lg border border-foreground/30 bg-background/90 shadow-sm">
                    <PenSquare className="h-4 w-4 text-card-foreground" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
          <MousePointer2 className="h-3 w-3" />
          <span>{result ? (result.success ? "Signature applied" : "Failed") : pdfFile ? "Ready to apply signature" : "Open a PDF to get started"}</span>
        </div>
        <div className="flex items-center gap-3">
          {processing && <Progress value={progress} className="h-1.5 w-24" />}
          {result && result.success && result.outputPath && (
            <>
              <Button variant="outline" size="xs" onClick={() => downloadResult(result.outputPath!)}><Download className="h-3 w-3" />Download</Button>
              <Button variant="outline" size="xs" onClick={() => openResultFolder(result.outputPath!)}><FolderOpen className="h-3 w-3" />Open Folder</Button>
            </>
          )}
          {!processing && !result && (
            <>
              <Button variant="outline" size="lg" className="gap-1.5" onClick={() => { setPdfFile(null); setResult(null); setPlacement(null) }}>Cancel</Button>
              <Button variant="default" size="lg" className="gap-1.5 shadow-sm" disabled={!pdfFile || !hasSignature} onClick={handleApplySignature}>
                <CheckCircle2 className="h-4 w-4" />Apply Signature
              </Button>
            </>
          )}
          {result && (
            <Button variant="default" size="sm" onClick={() => { setResult(null); setPdfFile(null); setPlacement(null) }}>Clear</Button>
          )}
        </div>
      </div>
    </div>
  )
}
