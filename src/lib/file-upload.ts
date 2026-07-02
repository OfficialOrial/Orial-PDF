export interface FileInfo {
  name: string
  path: string
  size: number
  sizeLabel: string
  extension: string
}

export interface FileValidationError {
  code: "unsupported" | "empty" | "too-large" | "duplicate"
  message: string
}

export interface FileUploadResult {
  files: FileInfo[]
  errors: FileValidationError[]
}

const MAX_FILE_SIZE = 500 * 1024 * 1024

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function getExtension(path: string): string {
  return path.split(".").pop()?.toLowerCase() || ""
}

export function getFileName(path: string): string {
  return path.replace(/\\/g, "/").split("/").pop() || path
}

export function acceptToFilters(accept: string): { name: string; extensions: string[] }[] | undefined {
  if (!accept) return undefined
  const exts = accept.split(",").map((e) => e.trim().replace(/^\./, "")).filter(Boolean)
  if (exts.length === 0) return undefined
  return [{ name: `Supported Files (${accept})`, extensions: exts }]
}

export function validateFiles(
  newFiles: FileInfo[],
  existingFiles: FileInfo[],
  allowedExtensions: string[],
  maxSize: number = MAX_FILE_SIZE,
): FileUploadResult {
  const errors: FileValidationError[] = []
  const valid: FileInfo[] = []
  const existingNames = new Set(existingFiles.map((f) => f.name.toLowerCase()))

  for (const file of newFiles) {
    if (file.size > maxSize) {
      errors.push({
        code: "too-large",
        message: `"${file.name}" exceeds the 500 MB limit`,
      })
      continue
    }
    if (allowedExtensions.length > 0 && !allowedExtensions.includes(file.extension)) {
      errors.push({
        code: "unsupported",
        message: `"${file.name}" has unsupported format (.${file.extension})`,
      })
      continue
    }
    if (existingNames.has(file.name.toLowerCase())) {
      errors.push({
        code: "duplicate",
        message: `"${file.name}" is already added`,
      })
      continue
    }
    valid.push(file)
    existingNames.add(file.name.toLowerCase())
  }

  return { files: valid, errors }
}

export async function openFileDialog(
  options: { multiple: boolean; accept: string },
): Promise<{ files: FileInfo[]; cancelled: boolean }> {
  try {
    const { open } = await import("@tauri-apps/plugin-dialog")
    const selected = await open({
      multiple: options.multiple,
      filters: acceptToFilters(options.accept) as any,
    })
    if (!selected) return { files: [], cancelled: true }
    const paths = Array.isArray(selected) ? selected : [selected]
    const files = await Promise.all((paths as string[]).map(async (path) => {
      const name = getFileName(path)
      const ext = getExtension(name)
      let size = 0
      try {
        const { stat } = await import("@tauri-apps/plugin-fs")
        const info = await stat(path)
        size = info.size
      } catch {}
      return { name, path, size, sizeLabel: size ? formatFileSize(size) : "--", extension: ext }
    }))
    return { files, cancelled: false }
  } catch (err) {
    console.error("openFileDialog error:", err)
    return { files: [], cancelled: true }
  }
}

export function getFileTypeIcon(name: string): string {
  const ext = getExtension(name)
  const imageExts = ["png", "jpg", "jpeg", "bmp", "webp", "tiff", "gif"]
  if (ext === "pdf") return "pdf"
  if (imageExts.includes(ext)) return "image"
  if (["html", "htm"].includes(ext)) return "html"
  if (["md", "markdown"].includes(ext)) return "markdown"
  if (["p12", "pfx"].includes(ext)) return "certificate"
  if (["doc", "docx"].includes(ext)) return "word"
  if (["xls", "xlsx"].includes(ext)) return "excel"
  if (["ppt", "pptx"].includes(ext)) return "powerpoint"
  return "generic"
}
