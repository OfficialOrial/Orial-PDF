import { useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  Key, ArrowLeft, FileText, CheckCircle2,
  AlertCircle, Upload, Download, FolderOpen, Eye, EyeOff
} from "lucide-react"
import { type FileInfo, openFileDialog, validateFiles } from "@/lib/file-upload"
import { invoke } from "@tauri-apps/api/core"
import type { ToolResult } from "@/lib/types"
import { downloadResult, openResultFolder } from "@/lib/types"

export function RemovePassword({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)

  const handleFile = useCallback(async () => {
    const { files: newFiles, cancelled } = await openFileDialog({ multiple: false, accept: ".pdf" })
    if (cancelled) return
    const { files: valid } = validateFiles(newFiles, files, ["pdf"])
    if (valid.length > 0) setFiles(valid.slice(0, 1))
  }, [files])

  const handleRemove = async () => {
    if (files.length === 0) return
    setProcessing(true); setProgress(0); setResult(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("remove_password", { input: files[0].path, password })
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
          <button onClick={onBack} className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent">
            <ArrowLeft className="h-4 w-4 text-card-foreground" />
          </button>
        )}
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary">
          <Key className="h-4 w-4 text-card-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-card-foreground">Remove Password</h1>
          <p className="text-xs text-muted-foreground">Remove password protection from a PDF</p>
        </div>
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
            </div>

            <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
              <div className="max-w-lg mx-auto">
                <Card>
                  <CardContent className="p-6 space-y-5">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-card-foreground" />
                      <span className="text-sm font-bold text-card-foreground">Current Password</span>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground mb-1.5">Enter the password to remove it</p>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter current PDF password"
                          className="w-full rounded-xl border border-border bg-background pl-3 pr-10 py-2.5 text-xs text-card-foreground placeholder-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-ring"
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4 text-muted-foreground" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {processing && (
                  <div className="rounded-xl border border-border bg-card p-4 mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-card-foreground">Removing password...</span>
                      <span className="text-xs text-muted-foreground tabular-nums">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5" />
                  </div>
                )}

                {result && (
                  <div className={cn("mt-4 rounded-xl border p-4", result.success ? "border-foreground/20 bg-card" : "border-destructive/20 bg-card")}>
                    <div className="flex items-start gap-3">
                      <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg shrink-0", result.success ? "bg-foreground text-background" : "bg-destructive/10 text-destructive")}>
                        {result.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className={cn("text-sm font-bold", result.success ? "text-card-foreground" : "text-destructive")}>
                          {result.success ? "Password Removed" : "Failed"}
                        </p>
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

                {!processing && !result && (
                  <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                    <Key className="h-12 w-12 mb-3 opacity-20" />
                    <p className="text-sm font-medium text-card-foreground">Enter password to remove</p>
                    <p className="text-xs mt-1">The file will be unprotected</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex items-center justify-between border-t border-border bg-card px-6 py-3 shrink-0">
          <button
            onClick={() => { setResult(null); setFiles([]); setPassword("") }}
            className="text-xs text-muted-foreground/60 hover:text-card-foreground"
          >
            Clear
          </button>
          <Button
            variant="default" size="lg"
            disabled={processing || !password}
            onClick={handleRemove}
            className="gap-2 px-6"
          >
            {processing ? (
              <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Removing...</>
            ) : (
              <><Key className="h-4 w-4" />Remove Password</>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}