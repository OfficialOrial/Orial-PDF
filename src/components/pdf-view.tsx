import { useState, useCallback, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  FileText, Search, ZoomIn, ZoomOut,
  Maximize2, Minimize2, ChevronLeft, ChevronRight,
  PanelLeft, Upload, X, File, ArrowUpFromLine,
  RotateCw, Printer, ScanSearch
} from "lucide-react"
import { Document, Page, pdfjs } from "react-pdf"
import { readFile } from "@tauri-apps/plugin-fs"
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url"


pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

interface PdfViewProps {
  initialFile?: string
}

export function PdfView({ initialFile }: PdfViewProps) {
  const [file, setFile] = useState<string | null>(initialFile || null)
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null)
  const [numPages, setNumPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [showThumbnails, setShowThumbnails] = useState(true)
  const [zoom, setZoom] = useState(100)
  const [fullscreen, setFullscreen] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchMatches, setSearchMatches] = useState<number[]>([])
  const [currentMatch, setCurrentMatch] = useState(-1)
  const [scrollMode, setScrollMode] = useState<"single" | "continuous">("continuous")
  const [fitMode, setFitMode] = useState<"fit-width" | "fit-page" | "actual-size">("actual-size")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const pageRefs = useRef<(HTMLDivElement | null)[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [docKey, setDocKey] = useState(0)
  const pdfTextRef = useRef<{ text: string; pageNum: number }[]>([])
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchAbortRef = useRef(false)

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener("fullscreenchange", handler)
    return () => document.removeEventListener("fullscreenchange", handler)
  }, [])

  const openFile = useCallback(async (filePath?: string) => {
    try {
      if (!filePath) {
        const { open } = await import("@tauri-apps/plugin-dialog")
        const selected = await open({
          multiple: false,
          filters: [{ name: "PDF", extensions: ["pdf"] }],
        })
        if (!selected) return
        filePath = selected as string
      }
      setFile(filePath)
      setError(null)
      setLoading(true)
      setSearchMatches([])
      setCurrentMatch(-1)
      setSearchQuery("")
      const data = await readFile(filePath)
      setFileBytes(data)
      setCurrentPage(1)
      setLoading(false)
      setDocKey((k) => k + 1)
    } catch (e) {
      console.error("openFile error:", e)
      setLoading(false)
      setError("Failed to open file. It may be corrupted, password-protected, or inaccessible.")
      setFileBytes(null)
    }
  }, [])

  useEffect(() => {
    if (initialFile && !file) {
      openFile(initialFile)
    }
  }, [initialFile, file, openFile])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    const path = e.dataTransfer.files[0]?.path
    if (path) await openFile(path)
  }, [openFile])

  const onDocumentLoad = ({ numPages: pages }: { numPages: number }) => {
    setNumPages(pages)
    setLoading(false)
    pageRefs.current = Array(pages).fill(null)
  }

  const onDocumentError = () => {
    setLoading(false)
    setError("Could not read this PDF. It may be corrupted or password-protected.")
  }

  const goToPage = (page: number) => {
    const p = Math.max(1, Math.min(page, numPages || 1))
    setCurrentPage(p)
    if (scrollMode === "continuous" && pageRefs.current[p - 1]) {
      pageRefs.current[p - 1]?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
  }

  const zoomIn = () => setZoom((z) => Math.min(z + 10, 500))
  const zoomOut = () => setZoom((z) => Math.max(z - 10, 25))

  const printPdf = useCallback(() => {
    if (!fileBytes) return
    const blob = new Blob([fileBytes], { type: "application/pdf" })
    const url = URL.createObjectURL(blob)
    const w = window.open(url, "_blank")
    if (w) {
      w.onload = () => {
        w.print()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } else {
      const iframe = document.createElement("iframe")
      iframe.style.display = "none"
      iframe.src = url
      document.body.appendChild(iframe)
      iframe.onload = () => {
        iframe.contentWindow?.print()
        setTimeout(() => { document.body.removeChild(iframe); URL.revokeObjectURL(url) }, 1000)
      }
    }
  }, [fileBytes])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()?.catch(() => {})
    } else {
      document.exitFullscreen()?.catch(() => {})
    }
  }

  useEffect(() => {
    if (fitMode === "actual-size" || !containerRef.current) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width - 64
        const h = entry.contentRect.height - 64
        if (fitMode === "fit-width") {
          setZoom(Math.max(25, Math.min(500, Math.round((w / 612) * 100))))
        } else if (fitMode === "fit-page") {
          const scaleX = w / 612
          const scaleY = h / 792
          setZoom(Math.max(25, Math.min(500, Math.round(Math.min(scaleX, scaleY) * 100))))
        }
      }
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [fitMode])

  useEffect(() => {
    if (!fileBytes) return
    searchAbortRef.current = false
    pdfTextRef.current = []
    const loadingTask = pdfjs.getDocument({ data: fileBytes })
    loadingTask.promise.then(async (doc) => {
      if (searchAbortRef.current) return
      const pages: { text: string; pageNum: number }[] = []
      for (let i = 1; i <= doc.numPages; i++) {
        if (searchAbortRef.current) return
        const page = await doc.getPage(i)
        const content = await page.getTextContent()
        const text = content.items.map((item: any) => item.str).join(" ")
        pages.push({ text: text.toLowerCase(), pageNum: i })
      }
      pdfTextRef.current = pages
    }).catch(() => {})
    return () => { searchAbortRef.current = true }
  }, [fileBytes])

  const performSearch = useCallback((query: string) => {
    setSearchQuery(query)
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    if (!query.trim()) {
      setSearchMatches([])
      setCurrentMatch(-1)
      return
    }
    searchTimerRef.current = setTimeout(() => {
      const q = query.toLowerCase()
      const matches: number[] = []
      for (const page of pdfTextRef.current) {
        if (page.text.includes(q)) matches.push(page.num)
      }
      setSearchMatches(matches)
      setCurrentMatch(matches.length > 0 ? 0 : -1)
      if (matches.length > 0) goToPage(matches[0])
    }, 200)
  }, [])

  const goToNextMatch = () => {
    if (searchMatches.length === 0) return
    const next = (currentMatch + 1) % searchMatches.length
    setCurrentMatch(next)
    goToPage(searchMatches[next])
  }

  const goToPrevMatch = () => {
    if (searchMatches.length === 0) return
    const prev = (currentMatch - 1 + searchMatches.length) % searchMatches.length
    setCurrentMatch(prev)
    goToPage(searchMatches[prev])
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "f") {
        e.preventDefault()
        setShowSearch(true)
        setTimeout(() => searchInputRef.current?.focus(), 100)
        return
      }
      if (e.ctrlKey && e.key === "=") { e.preventDefault(); zoomIn(); return }
      if (e.ctrlKey && e.key === "-") { e.preventDefault(); zoomOut(); return }
      if (e.ctrlKey && e.key === "0") { e.preventDefault(); setZoom(100); return }
      if (!showSearch && fileBytes) {
        if (e.key === "PageDown" || (e.key === "ArrowDown" && !e.ctrlKey)) { e.preventDefault(); goToPage(currentPage + 1) }
        if (e.key === "PageUp" || (e.key === "ArrowUp" && !e.ctrlKey)) { e.preventDefault(); goToPage(currentPage - 1) }
        if (e.key === "Home") { e.preventDefault(); goToPage(1) }
        if (e.key === "End") { e.preventDefault(); goToPage(numPages) }
      }
    }
    window.addEventListener("keydown", handler)
    return () => {
      window.removeEventListener("keydown", handler)
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [fileBytes, currentPage, numPages, showSearch, searchMatches, currentMatch])

  const scale = zoom / 100
  const fileName = file?.split(/[\\/]/).pop() || "Document"

  return (
    <div className={cn("flex h-full", fullscreen && "fixed inset-0 z-50 bg-background")}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {/* Thumbnails Sidebar */}
      {showThumbnails && (
        <div className="w-52 shrink-0 border-r border-border bg-card flex flex-col">
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-border">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70">Pages</p>
            {fileBytes && numPages > 0 && (
              <span className="text-[11px] text-muted-foreground/50 tabular-nums">{currentPage}/{numPages}</span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {!fileBytes ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <FileText className="h-8 w-8 mb-3 opacity-20" />
                <p className="text-[11px]">No document open</p>
              </div>
            ) : (
              Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 transition-all",
                    currentPage === pageNum
                      ? "bg-accent/80 ring-1 ring-ring/20"
                      : "hover:bg-accent/40"
                  )}
                >
                  <div className="flex h-[60px] w-[42px] items-center justify-center rounded border border-border/60 bg-background overflow-hidden shrink-0 shadow-xs">
                    <Page
                      pageNumber={pageNum}
                      width={42}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-card-foreground/80">{pageNum}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex h-10 items-center gap-0.5 border-b border-border bg-background px-2 shrink-0 select-none">
          <Button variant="ghost" size="iconSm" onClick={() => setShowThumbnails(!showThumbnails)}
            className={cn("h-7 w-7 text-muted-foreground/60 hover:text-card-foreground", showThumbnails && "text-card-foreground")}
            title="Toggle sidebar"
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </Button>

          <div className="mx-1.5 h-3.5 w-px bg-border/40" />

          <Button variant="ghost" size="iconSm" onClick={() => openFile()}
            className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground" title="Open file">
            <Upload className="h-3.5 w-3.5" />
          </Button>

          <div className="mx-1.5 h-3.5 w-px bg-border/40" />

          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="iconSm" onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1 || !fileBytes}
              className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground disabled:opacity-20"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <div className="flex items-center gap-1 mx-0.5">
              <input
                type="number"
                value={currentPage}
                onChange={(e) => goToPage(parseInt(e.target.value) || 1)}
                className="w-7 h-5 bg-transparent border-none text-center text-[11px] font-bold text-card-foreground focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                min={1} max={numPages || 1}
                disabled={!fileBytes}
              />
              <span className="text-[11px] text-muted-foreground/40">/</span>
              <span className="text-[11px] text-muted-foreground/50 tabular-nums">{numPages || 0}</span>
            </div>
            <Button variant="ghost" size="iconSm" onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= numPages || !fileBytes}
              className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground disabled:opacity-20"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="mx-1.5 h-3.5 w-px bg-border/40" />

          <Button variant="ghost" size="iconSm" onClick={() => setScrollMode(scrollMode === "single" ? "continuous" : "single")}
            className={cn("h-7 w-7 text-muted-foreground/60 hover:text-card-foreground", scrollMode === "continuous" && "text-card-foreground")}
            title={scrollMode === "continuous" ? "Single page" : "Continuous scroll"}
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" />
          </Button>

          <Button variant="ghost" size="iconSm" onClick={() => {
            const modes: ("fit-width" | "fit-page" | "actual-size")[] = ["fit-width", "fit-page", "actual-size"]
            const idx = modes.indexOf(fitMode)
            setFitMode(modes[(idx + 1) % modes.length])
          }}
            className={cn("h-7 w-7 text-muted-foreground/60 hover:text-card-foreground", fitMode !== "actual-size" && "text-card-foreground")}
            title={fitMode === "fit-width" ? "Fit width" : fitMode === "fit-page" ? "Fit page" : "Actual size"}
          >
            <ScanSearch className="h-3.5 w-3.5" />
          </Button>

          <div className="flex-1" />

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="iconSm" onClick={zoomOut} disabled={!fileBytes}
              className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground disabled:opacity-20">
              <ZoomOut className="h-3.5 w-3.5" />
            </Button>
            <span className="text-[11px] font-bold text-card-foreground tabular-nums min-w-[32px] text-center select-none">{zoom}%</span>
            <Button variant="ghost" size="iconSm" onClick={zoomIn} disabled={!fileBytes}
              className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground disabled:opacity-20">
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="mx-1.5 h-3.5 w-px bg-border/40" />

          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="iconSm" onClick={() => { setShowSearch(!showSearch); if (!showSearch) setTimeout(() => searchInputRef.current?.focus(), 100) }}
              disabled={!fileBytes}
              className={cn("h-7 w-7 text-muted-foreground/60 hover:text-card-foreground disabled:opacity-20", showSearch && "text-card-foreground")}
              title="Search (Ctrl+F)"
            >
              <Search className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="iconSm" onClick={printPdf}
              disabled={!fileBytes}
              className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground disabled:opacity-20"
              title="Print PDF (Ctrl+P)"
            >
              <Printer className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="iconSm" onClick={toggleFullscreen}
              className="h-7 w-7 text-muted-foreground/60 hover:text-card-foreground" title="Fullscreen (F11)">
              {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        {showSearch && (
          <div className="flex items-center gap-2 border-b border-border bg-card/80 px-4 py-2 shrink-0">
            <Search className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => performSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.shiftKey ? goToPrevMatch() : goToNextMatch() } }}
              placeholder="Search in document..."
              className="flex-1 bg-transparent text-sm text-card-foreground placeholder:text-muted-foreground/30 focus:outline-none"
              autoFocus
            />
            {searchMatches.length > 0 && (
              <span className="text-xs text-muted-foreground/60 tabular-nums whitespace-nowrap">
                {currentMatch + 1} / {searchMatches.length}
              </span>
            )}
            <Button variant="ghost" size="iconSm" onClick={goToPrevMatch} disabled={searchMatches.length === 0} className="h-6 w-6">
              <ChevronLeft className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="iconSm" onClick={goToNextMatch} disabled={searchMatches.length === 0} className="h-6 w-6">
              <ChevronRight className="h-3 w-3" />
            </Button>
            <Button variant="ghost" size="iconSm" onClick={() => { setShowSearch(false); setSearchQuery(""); setSearchMatches([]); setCurrentMatch(-1) }} className="h-6 w-6">
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}

        {/* Document Area */}
        <div ref={containerRef} className="flex-1 overflow-auto bg-muted/30">
          {!fileBytes && !loading && !error ? (
            <div className="flex flex-col items-center justify-center h-full select-none">
              <div
                onClick={() => openFile()}
                className="flex flex-col items-center gap-4 p-12 border-2 border-dashed border-border/20 rounded-xl cursor-pointer hover:border-muted-foreground/15 hover:bg-muted/5 active:bg-muted/10 transition-all max-w-sm mx-4 group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted/50 group-hover:bg-muted/70 transition-colors">
                  <File className="h-6 w-6 text-muted-foreground/40" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-card-foreground">Open a PDF</p>
                  <p className="text-xs text-muted-foreground/50 mt-1 leading-relaxed">Drag & drop or click to browse</p>
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-border border-t-foreground animate-spin mb-3" />
              <p className="text-sm text-muted-foreground">Loading document...</p>
              <p className="text-xs text-muted-foreground/40 mt-1">{fileName}</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full select-none">
              <div className="flex items-center justify-center rounded-full bg-destructive/5 h-14 w-14 mb-5">
                <X className="h-6 w-6 text-destructive/70" />
              </div>
              <p className="text-sm font-semibold text-card-foreground mb-1">Unable to open file</p>
              <p className="text-xs text-muted-foreground/50 mb-5 max-w-xs text-center leading-relaxed">{error}</p>
              <div className="flex items-center gap-3">
                <button onClick={() => openFile()}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border/60 text-xs font-medium text-card-foreground hover:bg-accent/50 active:bg-accent transition-colors"
                >
                  <Upload className="h-3.5 w-3.5 text-muted-foreground/60" /> Browse
                </button>
                {file && (
                  <button onClick={() => openFile(file)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-card-foreground/60 hover:text-card-foreground hover:bg-accent/40 active:bg-accent transition-colors"
                  >
                    <RotateCw className="h-3.5 w-3.5" /> Retry
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-8 px-4 gap-4 min-h-full">
              <Document
                key={docKey}
                file={{ data: fileBytes! }}
                onLoadSuccess={onDocumentLoad}
                onLoadError={onDocumentError}
                loading={
                  <div className="flex items-center justify-center py-20">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-border border-t-foreground animate-spin" />
                  </div>
                }
              >
                {scrollMode === "single" ? (
                  <div
                    className="w-full max-w-[816px]"
                    style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}
                  >
                    <div className="rounded-lg border border-border/60 bg-card shadow-sm overflow-hidden mb-6">
                      <div className="flex items-center justify-center bg-white px-8 py-6">
                        <Page
                          pageNumber={currentPage}
                          renderTextLayer={true}
                          renderAnnotationLayer={true}
                          className="shadow-xs"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full max-w-[816px] space-y-4">
                    {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                      <div
                        key={pageNum}
                        ref={(el) => { pageRefs.current[pageNum - 1] = el }}
                        style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}
                        className={cn(
                          "rounded-lg border shadow-sm overflow-hidden transition-all duration-150",
                          currentPage === pageNum
                            ? "border-ring/30 bg-card ring-1 ring-ring/10"
                            : "border-border/60 bg-card"
                        )}
                      >
                        <div className="flex items-center justify-center bg-white px-6 py-5">
                          <Page
                            pageNumber={pageNum}
                            renderTextLayer={true}
                            renderAnnotationLayer={true}
                            className={cn(
                              "shadow-xs",
                              searchMatches.includes(pageNum) && searchQuery && "ring-2 ring-primary/10 rounded-sm"
                            )}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Document>
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="flex h-7 items-center justify-between border-t border-border bg-card px-4 shrink-0 select-none">
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground/60">
            <span className="tabular-nums font-medium">
              {fileBytes ? `${currentPage} / ${numPages} pages` : "No document open"}
            </span>
            {fileBytes && (
              <>
                <span className="w-px h-2.5 bg-border/40" />
                <span className="truncate max-w-[200px]">{fileName}</span>
                {searchMatches.length > 0 && (
                  <>
                    <span className="w-px h-2.5 bg-border/40" />
                    <span className="text-primary/60">{searchMatches.length} match{searchMatches.length !== 1 ? "es" : ""}</span>
                  </>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {fileBytes && (
              <div className="flex items-center gap-1.5">
                <ZoomOut className="h-3 w-3 text-muted-foreground/30" />
                <input
                  type="range"
                  min={25} max={500}
                  value={zoom}
                  onChange={(e) => setZoom(parseInt(e.target.value))}
                  className="w-16 h-0.5 accent-foreground cursor-pointer"
                />
                <ZoomIn className="h-3 w-3 text-muted-foreground/30" />
                <span className="text-[11px] text-muted-foreground/60 tabular-nums min-w-[30px] text-right">{zoom}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}