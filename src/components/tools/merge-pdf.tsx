import { useState, useCallback } from "react"
import { invoke } from "@tauri-apps/api/core"
import { FileUpload } from "@/components/file-upload"
import { Combine } from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import type { ToolResult } from "@/lib/types"

export function MergePdf({ onBack }: { onBack?: () => void }) {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleProcess = useCallback(async () => {
    if (files.length < 2) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 250)
    try {
      const res = await invoke<ToolResult>("merge_pdfs", { inputs: files.map(f => f.path) })
      clearInterval(interval); setProgress(100)
      setResult(res)
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e), output_path: null })
    }
    setProcessing(false)
  }, [files])

  return (
    <FileUpload
      accept=".pdf"
      multiple={true}
      title="Merge PDF"
      description="Combine multiple PDFs into one document"
      icon={Combine}
      processing={processing}
      progress={progress}
      result={result}
      error={error}
      files={files}
      onFilesChange={setFiles}
      onProcess={handleProcess}
      onBack={onBack}
      processLabel="Merge PDF"
      processingLabel="Merging..."
      minFiles={2}
      showReorder={true}
    />
  )
}
