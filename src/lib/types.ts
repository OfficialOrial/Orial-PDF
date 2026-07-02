export interface ToolResult {
  success: boolean
  message: string
  outputPath?: string
  error?: string | null
}

export function addHistoryEntry(action: string, tool: string, file: string) {
  try {
    const raw = localStorage.getItem("orial-pdf-history") || "[]"
    const entries = JSON.parse(raw)
    entries.unshift({
      action,
      tool,
      file,
      time: new Date().toLocaleString(),
      timestamp: Date.now(),
    })
    if (entries.length > 100) entries.length = 100
    localStorage.setItem("orial-pdf-history", JSON.stringify(entries))
  } catch { /* ignore */ }
}

export function simulateProgress(
  setProgress: (p: number | ((prev: number) => number)) => void,
  setResult: (r: ToolResult | null) => void,
  setProcessing: (p: boolean) => void,
  message: string,
  delay = 1500,
  success = true,
) {
  const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), Math.round(delay / 6))
  setTimeout(() => {
    clearInterval(interval)
    setProgress(100)
    setResult({ success, message })
    setProcessing(false)
  }, delay)
}

export async function downloadResult(outputPath: string) {
  const { invoke } = await import("@tauri-apps/api/core")
  try {
    const outputDir = await invoke<string>("get_output_dir").catch(() => "")
    const fileName = outputPath.split("\\").pop() || "output.pdf"
    const defaultPath = outputDir ? outputDir + "\\" + fileName : fileName
    const ext = fileName.split(".").pop()?.toLowerCase() || "pdf"
    const filterName = ext === "zip" ? "Archive" : ext === "txt" ? "Text" : "PDF"
    const { save } = await import("@tauri-apps/plugin-dialog")
    const dest = await save({ defaultPath, filters: [{ name: filterName, extensions: [ext] }] })
    if (dest) {
      const { copyFile } = await import("@tauri-apps/plugin-fs")
      await copyFile(outputPath, dest)
    }
  } catch (e) { console.error("Save failed:", e) }
}

export async function openResultFolder(outputPath: string) {
  const { invoke } = await import("@tauri-apps/api/core")
  try { await invoke("open_in_explorer", { path: outputPath }) }
  catch (e) { console.error("Open folder failed:", e) }
}
