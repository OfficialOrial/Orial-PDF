import { invoke } from "@tauri-apps/api/core"

export async function downloadResult(outputPath: string) {
  try {
    const outputDir = await invoke<string>("get_output_dir").catch(() => "")
    const fileName = outputPath.split("\\").pop() || "output.pdf"
    const defaultPath = outputDir ? outputDir + "\\" + fileName : fileName
    const { save } = await import("@tauri-apps/plugin-dialog")
    const dest = await save({ defaultPath, filters: [{ name: "PDF", extensions: ["pdf"] }] })
    if (dest) {
      const { copyFile } = await import("@tauri-apps/plugin-fs")
      await copyFile(outputPath, dest)
    }
  } catch (e) { console.error("Save failed:", e) }
}

export async function openResultFolder(outputPath: string) {
  try { await invoke("open_in_explorer", { path: outputPath }) }
  catch (e) { console.error("Open folder failed:", e) }
}
