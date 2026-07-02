import { useState, useCallback } from "react"
import { invoke } from "@tauri-apps/api/core"
import { FileUpload } from "@/components/file-upload"
import { ToolLayout } from "@/components/tool-layout"
import { ProgressPanel } from "@/components/progress-panel"
import { ResultCard } from "@/components/result-card"
import { Button } from "@/components/ui/button"
import {
  FileText, FileType, FileCode, FileJson, Table, BookOpen,
  FileImage, Image, Globe, Link, Lock, Key, Shield,
  FileSignature, Signature, PenSquare, Combine, Scissors,
  RotateCw, Files, Crop, Split, Trash2, Shrink, FileSymlink,
  PenTool, Type, Highlighter, Eraser, Stamp, Layers, ZoomIn,
  Palette, ScanEye, Wrench, RefreshCw, FileWarning, FileMinus,
  GitCompare, Hash, AlignLeft, AlignCenter, Columns, FileDigit,
  Brackets, FolderSearch, Filter, FileArchive, CheckSquare,
  Square, SlidersHorizontal, FilePlus, Info, Play
} from "lucide-react"
import { type FileInfo } from "@/lib/file-upload"
import type { ToolResult } from "@/lib/types"
import { addHistoryEntry } from "@/lib/types"

const toolConfigs: Record<string, {
  icon: any
  title: string
  description: string
  accept: string
  multiple: boolean
  hasOutput: boolean
  processLabel?: string
  processingLabel?: string
  minFiles?: number
  showReorder?: boolean
}> = {
  // --- Convert ---
  "PDF to Word":           { icon: FileText,    title: "PDF to Word",        description: "Convert PDF to editable Word document",        accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to PPTX":           { icon: FileType,    title: "PDF to PPTX",        description: "Convert PDF to PowerPoint presentation",      accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to HTML":           { icon: FileCode,    title: "PDF to HTML",        description: "Convert PDF to web HTML format",              accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to XML":            { icon: FileJson,    title: "PDF to XML",         description: "Convert PDF to XML structured data",          accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to CSV":            { icon: Table,       title: "PDF to CSV",         description: "Extract tabular data from PDF to CSV",        accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to Markdown":       { icon: BookOpen,    title: "PDF to Markdown",    description: "Convert PDF to Markdown format",               accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to TIFF":           { icon: FileImage,   title: "PDF to TIFF",        description: "Convert PDF pages to TIFF images",            accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to Image":          { icon: Image,       title: "PDF to Image",       description: "Convert PDF pages to image files",            accept: ".pdf", multiple: false, hasOutput: true },
  "Image to PDF":          { icon: FilePlus,    title: "Image to PDF",       description: "Convert images to PDF document",              accept: ".png,.jpg,.jpeg,.bmp,.webp,.tiff", multiple: true, hasOutput: true },
  "HTML to PDF":           { icon: Globe,       title: "HTML to PDF",        description: "Convert HTML to PDF document",                accept: ".html,.htm", multiple: false, hasOutput: true },
  "URL to PDF":            { icon: Link,        title: "URL to PDF",         description: "Convert web page URL to PDF",                 accept: "", multiple: false, hasOutput: true },
  "Markdown to PDF":       { icon: FileText,    title: "Markdown to PDF",    description: "Convert Markdown file to PDF",                accept: ".md,.markdown", multiple: false, hasOutput: true },
  // --- Security ---
  "Add Password":          { icon: Lock,        title: "Add Password",       description: "Add password protection to your PDF",         accept: ".pdf", multiple: false, hasOutput: true },
  "Remove Password":       { icon: Key,         title: "Remove Password",    description: "Remove password from a protected PDF",        accept: ".pdf", multiple: false, hasOutput: true },
  "Change Permissions":    { icon: Shield,      title: "Change Permissions", description: "Modify PDF permissions and restrictions",      accept: ".pdf", multiple: false, hasOutput: true },
  "Add Watermark":         { icon: FileSignature, title: "Add Watermark",   description: "Add text or image watermark to PDF",           accept: ".pdf", multiple: false, hasOutput: true },
  "Cert Sign":             { icon: Signature,   title: "Cert Sign",          description: "Digitally sign PDF with certificate",         accept: ".pdf,.p12,.pfx", multiple: false, hasOutput: true },
  "Sign PDF":              { icon: PenSquare,   title: "Sign PDF",           description: "Add signatures to your documents",            accept: ".pdf", multiple: false, hasOutput: true },
  // --- Organize ---
  "Merge PDF":             { icon: Combine,     title: "Merge PDF",          description: "Combine multiple PDFs into one document seamlessly", accept: ".pdf", multiple: true, hasOutput: true, showReorder: true, minFiles: 2, processLabel: "Merge PDF", processingLabel: "Merging..." },
  "Split PDF":             { icon: Scissors,    title: "Split PDF",          description: "Split a PDF into individual pages or groups",  accept: ".pdf", multiple: false, hasOutput: true },
  "Rotate PDF":            { icon: RotateCw,    title: "Rotate PDF",         description: "Rotate PDF pages to correct orientation",     accept: ".pdf", multiple: false, hasOutput: true },
  "Organize PDF":          { icon: Files,       title: "Organize PDF",       description: "Reorder, remove, or extract pages",           accept: ".pdf", multiple: false, hasOutput: true },
  "Crop PDF":              { icon: Crop,        title: "Crop PDF",           description: "Crop PDF pages to remove unwanted areas",     accept: ".pdf", multiple: false, hasOutput: true },
  "Auto-Split PDF":        { icon: Split,       title: "Auto-Split PDF",     description: "Automatically split PDF by page count or size", accept: ".pdf", multiple: false, hasOutput: true },
  "Delete Pages":          { icon: Trash2,      title: "Delete Pages",       description: "Remove specific pages from your PDF",         accept: ".pdf", multiple: false, hasOutput: true },
  "Compress PDF":          { icon: Shrink,      title: "Compress PDF",       description: "Reduce file size while preserving quality",   accept: ".pdf", multiple: false, hasOutput: true },
  "Extract Pages":         { icon: FileSymlink, title: "Extract Pages",      description: "Extract selected pages into a new PDF",       accept: ".pdf", multiple: false, hasOutput: true },
  "Split by Size":         { icon: Scissors,    title: "Split by Size",      description: "Split PDF into files under a size limit",     accept: ".pdf", multiple: false, hasOutput: true },
  // --- Edit ---
  "Edit PDF":              { icon: PenTool,     title: "Edit PDF",           description: "Edit text and content of your document",      accept: ".pdf", multiple: false, hasOutput: true },
  "Add Text":              { icon: Type,        title: "Add Text",           description: "Add text annotations to your PDF",            accept: ".pdf", multiple: false, hasOutput: true },
  "Add Image":             { icon: Image,       title: "Add Image",          description: "Insert images into your PDF",                accept: ".pdf,.png,.jpg,.jpeg", multiple: false, hasOutput: true },
  "Highlight":             { icon: Highlighter, title: "Highlight",          description: "Highlight text in your PDF document",         accept: ".pdf", multiple: false, hasOutput: true },
  "Redact":                { icon: Eraser,      title: "Redact",             description: "Permanently remove sensitive content from PDF", accept: ".pdf", multiple: false, hasOutput: true },
  "Add Stamp":             { icon: Stamp,       title: "Add Stamp",          description: "Add stamp annotations to PDF pages",          accept: ".pdf", multiple: false, hasOutput: true },
  "Multi-Page Layout":     { icon: Layers,      title: "Multi-Page Layout",  description: "Arrange multiple pages per sheet",            accept: ".pdf", multiple: false, hasOutput: true },
  "Resize Page":           { icon: ZoomIn,      title: "Resize Page",        description: "Change PDF page size to standard formats",    accept: ".pdf", multiple: false, hasOutput: true },
  "Scale Pages":           { icon: ZoomIn,      title: "Scale Pages",        description: "Scale PDF page content to fit new size",      accept: ".pdf", multiple: false, hasOutput: true },
  "Adjust Contrast":       { icon: Palette,     title: "Adjust Contrast",    description: "Adjust brightness and contrast of PDF pages",  accept: ".pdf", multiple: false, hasOutput: true },
  // --- Other ---
  "OCR PDF":               { icon: ScanEye,     title: "OCR PDF",            description: "Extract text from scanned PDFs using OCR",    accept: ".pdf", multiple: false, hasOutput: true },
  "Repair":                { icon: Wrench,      title: "Repair",             description: "Repair corrupted or damaged PDF files",       accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to PDF/A":          { icon: RefreshCw,   title: "PDF to PDF/A",       description: "Convert PDF to archival PDF/A format",       accept: ".pdf", multiple: false, hasOutput: true },
  "Remove Blanks":         { icon: FileWarning, title: "Remove Blanks",      description: "Remove blank pages from your PDF",           accept: ".pdf", multiple: false, hasOutput: true },
  "Remove Annotations":    { icon: FileMinus,   title: "Remove Annotations",  description: "Remove all annotations from PDF",            accept: ".pdf", multiple: false, hasOutput: true },
  "Compare PDF":           { icon: GitCompare,  title: "Compare PDF",        description: "Compare two PDF files for differences",       accept: ".pdf", multiple: false, hasOutput: true },
  "Add Page Numbers":      { icon: Hash,        title: "Add Page Numbers",   description: "Add page numbers to your PDF document",       accept: ".pdf", multiple: false, hasOutput: true },
  "Add Header/Footer":     { icon: AlignLeft,   title: "Add Header/Footer",  description: "Add headers and footers to PDF pages",        accept: ".pdf", multiple: false, hasOutput: true },
  "Add Background":        { icon: AlignCenter, title: "Add Background",     description: "Add background color or image to PDF",        accept: ".pdf", multiple: false, hasOutput: true },
  "Add Image to All":      { icon: Columns,     title: "Add Image to All",   description: "Add an image to every page of PDF",           accept: ".pdf,.png,.jpg,.jpeg", multiple: false, hasOutput: true },
  "Flatten":               { icon: FileDigit,   title: "Flatten",            description: "Flatten PDF form fields and annotations",     accept: ".pdf", multiple: false, hasOutput: true },
  "Sanitize":              { icon: Brackets,    title: "Sanitize",           description: "Remove hidden metadata and content from PDF", accept: ".pdf", multiple: false, hasOutput: true },
  "PDF to Text":           { icon: FileText,    title: "PDF to Text",        description: "Extract plain text content from PDF",         accept: ".pdf", multiple: false, hasOutput: true },
  "Get Info":              { icon: Info,        title: "Get Info",           description: "View PDF document properties and metadata",   accept: ".pdf", multiple: false, hasOutput: false },
  "Extract Images":        { icon: FolderSearch, title: "Extract Images",    description: "Extract all images embedded in PDF",          accept: ".pdf", multiple: false, hasOutput: true },
  "Filter by Size":        { icon: Filter,      title: "Filter by Size",     description: "Split PDF by page count or file size limit",    accept: ".pdf", multiple: false, hasOutput: true },
  "Auto-Rename":           { icon: FileArchive, title: "Auto-Rename",        description: "Automatically rename PDF files based on content", accept: ".pdf", multiple: false, hasOutput: true },
  "Auto-Redact":           { icon: CheckSquare, title: "Auto-Redact",        description: "Automatically redact sensitive patterns",      accept: ".pdf", multiple: false, hasOutput: true },
  "Set Metadata":          { icon: Square,      title: "Set Metadata",       description: "Set PDF document title, author, and subject", accept: ".pdf", multiple: false, hasOutput: true },
  "Remove Metadata":       { icon: FileMinus,   title: "Remove Metadata",    description: "Remove all metadata from PDF document",       accept: ".pdf", multiple: false, hasOutput: true },
  "Batch Processing":      { icon: SlidersHorizontal, title: "Batch Processing", description: "Process multiple PDFs in batch",       accept: ".pdf", multiple: true, hasOutput: true },
}

const toolCommands: Record<string, { command: string; mapParams: (paths: string[]) => Record<string, any> }> = {
  "Merge PDF": { command: "merge_pdfs", mapParams: (p) => ({ inputs: p }) },
  "Split PDF": { command: "split_pdf", mapParams: (p) => ({ input: p[0], mode: "range", ranges: "all", pageCount: 0 }) },
  "Compress PDF": { command: "compress_pdf", mapParams: (p) => ({ input: p[0], level: "medium" }) },
  "Rotate PDF": { command: "rotate_pdf", mapParams: (p) => ({ input: p[0], degrees: 90 }) },
  "Extract Pages": { command: "extract_pages", mapParams: (p) => ({ input: p[0], pageNumbers: "1" }) },
  "Delete Pages": { command: "remove_pages", mapParams: (p) => ({ input: p[0], pageNumbers: "1" }) },
  "Organize PDF": { command: "reorder_pages", mapParams: (p) => ({ input: p[0], newOrder: "1" }) },
  "Add Watermark": { command: "add_watermark", mapParams: (p) => ({ input: p[0], text: "Draft", fontSize: 30, opacity: 0.3, rotation: 0 }) },
  "Get Info": { command: "get_pdf_metadata", mapParams: (p) => ({ input: p[0] }) },
  "Image to PDF": { command: "convert_to_pdf", mapParams: (p) => ({ inputPath: p[0] }) },
  "Add Password": { command: "add_password", mapParams: (p) => ({ input: p[0], password: "password", ownerPassword: "", keyLength: 256, preventPrinting: false, preventModify: true, preventExtract: true }) },
  "Remove Password": { command: "remove_password", mapParams: (p) => ({ input: p[0], password: "" }) },
  "Change Permissions": { command: "change_permissions", mapParams: (p) => ({ input: p[0], password: "", ownerPassword: "password", canPrint: true, canModify: true, canExtract: true }) },
  "OCR PDF": { command: "ocr_pdf", mapParams: (p) => ({ input: p[0], language: "eng", ocrType: "force-ocr", deskew: false, clean: false }) },
  "PDF to Text": { command: "extract_text", mapParams: (p) => ({ input: p[0] }) },
  "PDF to Word": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "docx" }) },
  "PDF to PPTX": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "pptx" }) },
  "PDF to HTML": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "html" }) },
  "PDF to XML": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "xml" }) },
  "PDF to CSV": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "csv" }) },
  "PDF to Markdown": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "markdown" }) },
  "PDF to TIFF": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "tiff" }) },
  "PDF to Image": { command: "convert_pdf_file", mapParams: (p) => ({ input: p[0], format: "imagezip" }) },
  "HTML to PDF": { command: "convert_html_to_pdf", mapParams: (p) => ({ input: p[0] }) },
  "URL to PDF": { command: "convert_url_to_pdf", mapParams: (p) => ({ url: p[0] }) },
  "Markdown to PDF": { command: "convert_markdown_to_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Crop PDF": { command: "crop_pdf", mapParams: (p) => ({ input: p[0], x: 0, y: 0, width: 100, height: 100 }) },
  "Auto-Split PDF": { command: "auto_split_pdf", mapParams: (p) => ({ input: p[0], pageCount: 2 }) },
  "Split by Size": { command: "split_by_size", mapParams: (p) => ({ input: p[0], splitType: "size", value: 5 }) },
  "Add Stamp": { command: "add_stamp", mapParams: (p) => ({ input: p[0], stampText: "APPROVED", fontSize: 48, opacity: 0.3 }) },
  "Multi-Page Layout": { command: "multi_page_layout", mapParams: (p) => ({ input: p[0], pagesPerSheet: 2 }) },
  "Scale Pages": { command: "scale_pages", mapParams: (p) => ({ input: p[0], scaleFactor: 1.0 }) },
  "Repair": { command: "repair_pdf", mapParams: (p) => ({ input: p[0] }) },
  "PDF to PDF/A": { command: "convert_to_pdfa", mapParams: (p) => ({ input: p[0] }) },
  "Remove Blanks": { command: "remove_blanks", mapParams: (p) => ({ input: p[0], threshold: 0.1 }) },
  "Remove Annotations": { command: "remove_annotations", mapParams: (p) => ({ input: p[0] }) },
  "Add Page Numbers": { command: "add_page_numbers", mapParams: (p) => ({ input: p[0], position: "bottomCenter", margin: 50 }) },
  "Flatten": { command: "flatten_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Sanitize": { command: "sanitize_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Extract Images": { command: "extract_images_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Auto-Rename": { command: "auto_rename_pdf", mapParams: (p) => ({ input: p[0], pattern: "document_%n" }) },
  "Set Metadata": { command: "set_metadata", mapParams: (p) => ({ input: p[0], title: "", author: "", subject: "", keywords: "" }) },
  "Remove Metadata": { command: "remove_metadata_stirling", mapParams: (p) => ({ input: p[0] }) },
  "Compare PDF": { command: "compare_pdf", mapParams: (p) => ({ left: p[0], right: p[1] || p[0] }) },
  "Edit PDF": { command: "edit_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Batch Processing": { command: "batch_process", mapParams: (p) => ({ inputs: p, operation: "compress" }) },
  "Cert Sign": { command: "cert_sign_pdf", mapParams: (p) => ({ input: p[0], certPath: p[1] || p[0], password: "", sigType: "visible" }) },
  "Sign PDF": { command: "add_watermark", mapParams: (p) => ({ input: p[0], text: "Signed", fontSize: 30, opacity: 0.5, rotation: 0 }) },
  "Add Text": { command: "add_stamp", mapParams: (p) => ({ input: p[0], stampText: "Text", fontSize: 24, opacity: 0.8 }) },
  "Add Image": { command: "overlay_pdf", mapParams: (p) => ({ input: p[0], overlay: p[1] || p[0], position: "center" }) },
  "Highlight": { command: "add_stamp", mapParams: (p) => ({ input: p[0], stampText: "HIGHLIGHT", fontSize: 48, opacity: 0.2 }) },
  "Redact": { command: "sanitize_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Add Header/Footer": { command: "add_stamp", mapParams: (p) => ({ input: p[0], stampText: "Header/Footer", fontSize: 12, opacity: 0.5 }) },
  "Add Background": { command: "overlay_pdf", mapParams: (p) => ({ input: p[0], overlay: p[1] || p[0], position: "center" }) },
  "Add Image to All": { command: "overlay_pdf", mapParams: (p) => ({ input: p[0], overlay: p[1] || p[0], position: "center" }) },
  "Auto-Redact": { command: "sanitize_pdf", mapParams: (p) => ({ input: p[0] }) },
  "Filter by Size": { command: "split_by_size", mapParams: (p) => ({ input: p[0], splitType: "page", value: 5 }) },
  "Adjust Contrast": { command: "compress_pdf", mapParams: (p) => ({ input: p[0], level: "medium" }) },
  "Resize Page": { command: "scale_pages", mapParams: (p) => ({ input: p[0], scaleFactor: 1.5 }) },
}

export function ToolPage({ tool, onBack }: { tool: string; onBack?: () => void }) {
  const config = toolConfigs[tool]

  const [files, setFiles] = useState<FileInfo[]>([])
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ToolResult | null>(null)
  const [urlInput, setUrlInput] = useState("")

  const isUrlTool = tool === "URL to PDF"

  const handleProcess = useCallback(async () => {
    if (!isUrlTool && files.length === 0) return
    if (isUrlTool && !urlInput.trim()) return
    setProcessing(true); setProgress(0); setResult(null); setError(null)
    const interval = setInterval(() => setProgress((p) => Math.min(p + 15, 90)), 300)
    try {
      const cmd = toolCommands[tool]
      if (cmd) {
        const params = isUrlTool
          ? cmd.mapParams([urlInput.trim()])
          : cmd.mapParams(files.map(f => f.path))
        const res = await invoke<ToolResult>(cmd.command, params)
        clearInterval(interval); setProgress(100)
        setResult(res)
        if (res.success) {
          const fileName = files[0]?.name || urlInput.trim() || "file"
          addHistoryEntry(config.title || tool, tool, fileName)
        }
      } else {
        clearInterval(interval)
        setResult({ success: false, message: `"${tool}" is not yet connected to a backend command. This tool will be available in a future update.` })
      }
    } catch (e) {
      clearInterval(interval)
      setResult({ success: false, message: String(e) })
    }
    setProcessing(false)
  }, [files, tool, isUrlTool, urlInput])

  if (!config) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Tool not found: {tool}
      </div>
    )
  }

  if (isUrlTool) {
    const Icon = config.icon
    return (
      <ToolLayout icon={Icon} title={config.title} description={config.description} onBack={onBack}>
        <div className="flex-1 flex items-center justify-center bg-muted/30 p-6">
          <div className="w-full max-w-lg space-y-4">
            <label className="text-sm font-medium text-card-foreground">Enter URL</label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-card-foreground placeholder:text-muted-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button
              size="lg"
              className="w-full gap-3 text-xs uppercase tracking-wider font-semibold"
              disabled={!urlInput.trim() || processing}
              onClick={handleProcess}
            >
              {processing ? (
                <><span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Converting...</>
              ) : (
                <><Play className="h-4 w-4" />Convert to PDF</>
              )}
            </Button>

            {processing && <ProgressPanel progress={progress} label="Converting..." title={config.title} />}

            {result && <ResultCard success={result.success} message={result.message} outputPath={result.outputPath} />}
          </div>
        </div>
      </ToolLayout>
    )
  }

  return (
    <FileUpload
      accept={config.accept}
      multiple={config.multiple}
      title={config.title}
      description={config.description}
      icon={config.icon}
      processing={processing}
      progress={progress}
      result={result}
      error={error}
      files={files}
      onFilesChange={setFiles}
      onProcess={handleProcess}
      onBack={onBack}
      processLabel={config.processLabel}
      processingLabel={config.processingLabel}
      minFiles={config.minFiles || 1}
      showReorder={config.showReorder}
    />
  )
}
