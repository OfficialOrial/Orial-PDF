import { Button } from "@/components/ui/button"
import {
  FolderOpen, Combine, Scissors, Shrink, FileSearch, PenTool,
  Lock, PenSquare, ArrowRight
} from "lucide-react"
import { useState } from "react"

const quickTools = [
  { icon: Combine, label: "Merge PDF", desc: "Combine multiple PDFs into one" },
  { icon: Scissors, label: "Split PDF", desc: "Split into separate pages" },
  { icon: Shrink, label: "Compress PDF", desc: "Reduce file size" },
  { icon: FileSearch, label: "OCR PDF", desc: "Extract text from scans" },
  { icon: PenTool, label: "Edit PDF", desc: "Add text and annotations" },
  { icon: Lock, label: "Protect PDF", desc: "Add password protection" },
  { icon: PenSquare, label: "Sign PDF", desc: "Add digital signatures" },
  { icon: Combine, label: "All Tools", desc: "Browse all available tools" },
]

export function Dashboard({ onOpenFile, onNavigate }: { onOpenFile?: () => void; onNavigate?: (v: string) => void }) {
  const [dragOver, setDragOver] = useState(false)

  return (
    <div
      className={`h-full overflow-y-auto transition-colors duration-200 relative ${dragOver ? "bg-accent/50" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); onOpenFile?.() }}
    >
      <div className="mx-auto max-w-4xl px-10 py-16">
        {/* Welcome Header */}
        <div className="text-center mb-14">
          <div className="flex items-center justify-center mb-5">
            <img src="/favicon.svg" alt="Orial PDF" className="h-20 w-20" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-card-foreground">Orial PDF</h1>
          <p className="mt-3 text-[15px] text-muted-foreground max-w-md mx-auto leading-relaxed font-medium">
            Privacy-first PDF editor. Everything stays on your device — no cloud, no account, no tracking.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-4 mb-14">
          <Button size="lg" onClick={onOpenFile} className="gap-2.5 px-7 h-11 text-sm font-bold shadow-sm">
            <FolderOpen className="h-4 w-4" /> Open File
          </Button>
          <Button variant="outline" size="lg" onClick={() => onNavigate?.("All Tools")} className="gap-2.5 px-7 h-11 text-sm font-bold">
            All Tools <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Quick Tools Grid */}
        <div>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="h-px flex-1 bg-border/40" />
            <span className="text-[11px] font-bold text-muted-foreground/50 uppercase tracking-[0.15em]">Quick Tools</span>
            <div className="h-px flex-1 bg-border/40" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {quickTools.map((tool) => {
              const Icon = tool.icon
              return (
                <button
                  key={tool.label}
                  onClick={() => onNavigate?.(tool.label === "All Tools" ? "All Tools" : tool.label)}
                  className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-5 hover:border-ring/30 hover:bg-accent hover:shadow-sm transition-all group"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary group-hover:bg-background transition-colors">
                    <Icon className="h-5 w-5 text-card-foreground" />
                  </div>
                  <span className="text-sm font-bold text-card-foreground">{tool.label}</span>
                  <span className="text-[11px] text-muted-foreground/60 text-center leading-snug">{tool.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-14 text-center">
          <p className="text-xs text-muted-foreground/40 font-medium">All processing happens locally. Your files never leave your device.</p>
        </div>
      </div>
    </div>
  )
}
