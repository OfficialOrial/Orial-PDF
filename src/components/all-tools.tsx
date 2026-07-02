import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Combine, Scissors, Shrink, FileImage, PenTool,
  Files, Lock, PenSquare, LayoutDashboard, Search, Grid3X3, List, FileText,
  FileType, FileCode, FileJson, Table, BookOpen, Globe, Link, Shield, Key,
  RotateCw, Crop, Trash2, Image, Type, Highlighter, Eraser, Stamp,
  Layers, ZoomIn, Palette, ScanEye, Wrench, RefreshCw, FileWarning,
  FileMinus, FileSymlink, Split, Hash, AlignLeft, AlignCenter, Columns,
  FileDigit, Brackets, FolderSearch, Filter, FileArchive, CheckSquare,
  Square, SlidersHorizontal, GitCompare, Signature, FileSignature, FilePlus,
  Info
} from "lucide-react"
import { cn } from "@/lib/utils"

interface ToolCard {
  icon: any
  label: string
  description: string
  badge?: string
  category: string
}

const toolCategories: { name: string; tools: ToolCard[] }[] = [
  {
    name: "Convert",
    tools: [
      { icon: FileText, label: "PDF to Word", description: "PDF to editable Word document", category: "Convert" },
      { icon: FileType, label: "PDF to PPTX", description: "PDF to PowerPoint presentation", category: "Convert" },
      { icon: FileCode, label: "PDF to HTML", description: "PDF to web HTML format", category: "Convert" },
      { icon: FileJson, label: "PDF to XML", description: "PDF to XML structured data", category: "Convert" },
      { icon: Table, label: "PDF to CSV", description: "Extract tabular data from PDF", category: "Convert" },
      { icon: BookOpen, label: "PDF to Markdown", description: "PDF to Markdown format", category: "Convert" },
      { icon: FileImage, label: "PDF to TIFF", description: "PDF pages to TIFF images", category: "Convert" },
      { icon: Image, label: "PDF to Image", description: "PDF pages to image files", category: "Convert" },
      { icon: FilePlus, label: "Image to PDF", description: "Images to PDF document", category: "Convert", badge: "PNG,JPG" },
      { icon: Globe, label: "HTML to PDF", description: "HTML file to PDF document", category: "Convert" },
      { icon: Link, label: "URL to PDF", description: "Web page URL to PDF", category: "Convert" },
      { icon: FileText, label: "Markdown to PDF", description: "Markdown file to PDF", category: "Convert" },
    ],
  },
  {
    name: "Security",
    tools: [
      { icon: Lock, label: "Add Password", description: "Password protect your PDF", category: "Security", badge: "Protect" },
      { icon: Key, label: "Remove Password", description: "Remove PDF password protection", category: "Security" },
      { icon: Shield, label: "Change Permissions", description: "Modify PDF permissions", category: "Security" },
      { icon: FileSignature, label: "Add Watermark", description: "Add text or image watermark", category: "Security" },
      { icon: Signature, label: "Cert Sign", description: "Digitally sign with certificate", category: "Security" },
      { icon: PenSquare, label: "Sign PDF", description: "Add digital signatures", category: "Security" },
    ],
  },
  {
    name: "Organize",
    tools: [
      { icon: Combine, label: "Merge PDF", description: "Combine multiple PDFs into one", category: "Organize", badge: "Popular" },
      { icon: Scissors, label: "Split PDF", description: "Split into individual pages", category: "Organize" },
      { icon: RotateCw, label: "Rotate PDF", description: "Rotate page orientation", category: "Organize" },
      { icon: Files, label: "Organize PDF", description: "Reorder, remove, extract pages", category: "Organize" },
      { icon: Crop, label: "Crop PDF", description: "Crop unwanted page areas", category: "Organize" },
      { icon: Split, label: "Auto-Split PDF", description: "Split by page count or size", category: "Organize" },
      { icon: Trash2, label: "Delete Pages", description: "Remove specific pages", category: "Organize" },
      { icon: Shrink, label: "Compress PDF", description: "Reduce file size", category: "Organize", badge: "Popular" },
      { icon: FileSymlink, label: "Extract Pages", description: "Extract selected pages", category: "Organize" },
      { icon: Scissors, label: "Split by Size", description: "Split under a size limit", category: "Organize" },
    ],
  },
  {
    name: "Edit",
    tools: [
      { icon: PenTool, label: "Edit PDF", description: "Edit text and content", category: "Edit", badge: "Popular" },
      { icon: Type, label: "Add Text", description: "Text annotations", category: "Edit" },
      { icon: Image, label: "Add Image", description: "Insert images", category: "Edit" },
      { icon: Highlighter, label: "Highlight", description: "Highlight text", category: "Edit" },
      { icon: Eraser, label: "Redact", description: "Remove sensitive content", category: "Edit" },
      { icon: Stamp, label: "Add Stamp", description: "Stamp annotations", category: "Edit" },
      { icon: Layers, label: "Multi-Page Layout", description: "Multiple pages per sheet", category: "Edit" },
      { icon: ZoomIn, label: "Resize Page", description: "Change page size", category: "Edit" },
      { icon: ZoomIn, label: "Scale Pages", description: "Scale page content", category: "Edit" },
      { icon: Palette, label: "Adjust Contrast", description: "Brightness and contrast", category: "Edit" },
    ],
  },
  {
    name: "Other",
    tools: [
      { icon: ScanEye, label: "OCR PDF", description: "Extract text from scans", category: "Other", badge: "AI" },
      { icon: GitCompare, label: "Compare PDF", description: "Compare two PDFs for differences", category: "Other" },
      { icon: Wrench, label: "Repair", description: "Repair corrupted PDFs", category: "Other" },
      { icon: RefreshCw, label: "PDF to PDF/A", description: "Convert to archival format", category: "Other" },
      { icon: FileWarning, label: "Remove Blanks", description: "Remove blank pages", category: "Other" },
      { icon: FileMinus, label: "Remove Annotations", description: "Remove all annotations", category: "Other" },
      { icon: Hash, label: "Add Page Numbers", description: "Add page numbers", category: "Other" },
      { icon: AlignLeft, label: "Add Header/Footer", description: "Headers and footers", category: "Other" },
      { icon: AlignCenter, label: "Add Background", description: "Background color or image", category: "Other" },
      { icon: Columns, label: "Add Image to All", description: "Image to every page", category: "Other" },
      { icon: FileDigit, label: "Flatten", description: "Flatten form fields", category: "Other" },
      { icon: Brackets, label: "Sanitize", description: "Remove hidden metadata", category: "Other" },
      { icon: FileText, label: "PDF to Text", description: "Extract plain text", category: "Other" },
      { icon: Info, label: "Get Info", description: "View document properties", category: "Other" },
      { icon: FolderSearch, label: "Extract Images", description: "Extract embedded images", category: "Other" },
      { icon: Filter, label: "Filter by Size", description: "Filter pages by size", category: "Other" },
      { icon: FileArchive, label: "Auto-Rename", description: "Auto rename PDFs", category: "Other" },
      { icon: CheckSquare, label: "Auto-Redact", description: "Auto redact patterns", category: "Other" },
      { icon: Square, label: "Set Metadata", description: "Set document metadata", category: "Other" },
      { icon: FileMinus, label: "Remove Metadata", description: "Remove all metadata", category: "Other" },
      { icon: SlidersHorizontal, label: "Batch Processing", description: "Process multiple PDFs", category: "Other", badge: "Batch" },
    ],
  },
]

const allTools = toolCategories.flatMap((c) => c.tools)
const categoryNames = ["All", ...toolCategories.map((c) => c.name)]

export function AllTools({ onSelectTool }: { onSelectTool: (tool: string) => void }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("All")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const filteredBySearch = allTools.filter((tool) => {
    const q = searchQuery.toLowerCase()
    return tool.label.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q)
  })

  const toolsToShow = activeCategory === "All"
    ? filteredBySearch
    : filteredBySearch.filter((t) => {
        const cat = toolCategories.find((c) => c.name === activeCategory)
        return cat && cat.tools.some((ct) => ct.label === t.label)
      })

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-10 py-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary shadow-sm">
            <LayoutDashboard className="h-6 w-6 text-card-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-card-foreground">All Tools</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Choose a tool to get started</p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 rounded-xl border border-border bg-card pl-10 pr-4 text-sm text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {categoryNames.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all",
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-card-foreground hover:bg-accent"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-0.5 ml-auto border border-border rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md transition-all",
                viewMode === "grid" ? "bg-accent text-card-foreground" : "text-muted-foreground hover:text-card-foreground"
              )}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md transition-all",
                viewMode === "list" ? "bg-accent text-card-foreground" : "text-muted-foreground hover:text-card-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Tools by Category */}
        {searchQuery ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-3">Search Results</p>
            <ToolGrid tools={toolsToShow} onSelectTool={onSelectTool} viewMode={viewMode} />
          </div>
        ) : activeCategory === "All" ? (
          toolCategories.map((cat) => {
            const catTools = cat.tools
            return (
              <div key={cat.name} className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-3">{cat.name}</p>
                <ToolGrid tools={catTools} onSelectTool={onSelectTool} viewMode={viewMode} />
              </div>
            )
          })
        ) : (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-3">{activeCategory}</p>
            <ToolGrid tools={toolsToShow} onSelectTool={onSelectTool} viewMode={viewMode} />
          </div>
        )}
      </div>
    </div>
  )
}

function ToolGrid({ tools, onSelectTool, viewMode }: { tools: ToolCard[]; onSelectTool: (t: string) => void; viewMode: "grid" | "list" }) {
  if (tools.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Search className="h-8 w-8 mb-3 opacity-30" />
        <p className="text-sm font-medium">No tools found</p>
        <p className="text-xs mt-1">Try a different search term</p>
      </div>
    )
  }
  if (viewMode === "grid") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tools.map((tool) => {
          const Icon = tool.icon
          return (
            <Card
              key={tool.label}
              className="cursor-pointer transition-all border-border/60 hover:border-ring/30 hover:shadow-sm group"
              onClick={() => onSelectTool(tool.label)}
            >
              <CardContent className="flex flex-col items-start gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary group-hover:bg-accent transition-colors">
                  <Icon className="h-5 w-5 text-card-foreground" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-card-foreground">{tool.label}</span>
                    {tool.badge && <Badge variant="outline" className="text-[9px] leading-none px-1.5 py-0.5">{tool.badge}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground/60 mt-1 leading-relaxed">{tool.description}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    )
  }
  return (
    <Card>
      <CardContent className="p-2">
        {tools.map((tool) => {
          const Icon = tool.icon
          return (
            <div
              key={tool.label}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-accent cursor-pointer transition-colors group"
              onClick={() => onSelectTool(tool.label)}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary group-hover:bg-background transition-colors">
                <Icon className="h-4 w-4 text-card-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-card-foreground">{tool.label}</span>
                  {tool.badge && <Badge variant="outline" className="text-[9px] leading-none px-1.5 py-0.5">{tool.badge}</Badge>}
                </div>
                <p className="text-xs text-muted-foreground/60">{tool.description}</p>
              </div>
              <span className="text-[11px] text-muted-foreground/50">{tool.category}</span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
