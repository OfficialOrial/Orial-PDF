import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  FileText, FolderOpen, Combine, Scissors,
  Clock, Settings, Upload
} from "lucide-react"
import { useState } from "react"

const recentFiles = [
  { name: "Invoice_Q3_2024.pdf", path: "C:\\Documents\\Invoices", time: "2 hours ago" },
  { name: "Project_Proposal_Draft.pdf", path: "C:\\Projects\\Proposal", time: "Yesterday" },
  { name: "Annual_Report_2023.pdf", path: "C:\\Documents\\Reports", time: "3 days ago" },
]

export function EmptyState({ onOpenFile }: { onOpenFile?: () => void }) {
  const [dragOver, setDragOver] = useState(false)

  return (
    <div
      className={`flex h-full w-full items-start justify-center pt-16 pb-12 px-6 transition-colors duration-200 ${
        dragOver ? "bg-accent/50" : ""
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); onOpenFile?.() }}
    >
      <div className="flex flex-col items-center w-full max-w-[640px]">
        {/* Welcome section */}
        <div className="flex flex-col items-center mb-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary mb-5 shadow-lg shadow-black/5">
            <FileText className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-card-foreground tracking-tight">Welcome to Orial PDF</h1>
          <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm leading-relaxed">
            Privacy-first PDF editor. Everything stays on your device — no cloud, no account, no tracking.
          </p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-4 w-full mb-12">
          <Card className="hover:border-ring/50 transition-colors cursor-pointer" onClick={onOpenFile}>
            <CardContent className="flex flex-col items-center gap-2.5 py-6 px-4">
              <FolderOpen className="h-6 w-6 text-card-foreground" />
              <span className="text-sm font-medium">Open File</span>
              <Badge variant="outline" className="text-[10px] leading-none">Ctrl+O</Badge>
            </CardContent>
          </Card>
          <Card className="hover:border-ring/50 transition-colors cursor-pointer">
            <CardContent className="flex flex-col items-center gap-2.5 py-6 px-4">
              <Combine className="h-6 w-6 text-card-foreground" />
              <span className="text-sm font-medium">Merge PDFs</span>
              <Badge variant="outline" className="text-[10px] leading-none">Batch</Badge>
            </CardContent>
          </Card>
          <Card className="hover:border-ring/50 transition-colors cursor-pointer">
            <CardContent className="flex flex-col items-center gap-2.5 py-6 px-4">
              <Scissors className="h-6 w-6 text-card-foreground" />
              <span className="text-sm font-medium">Split PDF</span>
              <Badge variant="outline" className="text-[10px] leading-none">Tool</Badge>
            </CardContent>
          </Card>
          <Card className="hover:border-ring/50 transition-colors cursor-pointer">
            <CardContent className="flex flex-col items-center gap-2.5 py-6 px-4">
              <Settings className="h-6 w-6 text-card-foreground" />
              <span className="text-sm font-medium">Settings</span>
              <Badge variant="outline" className="text-[10px] leading-none">Prefs</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Drag-drop area */}
        <div
          className={`relative w-full rounded-xl border-2 border-dashed transition-all duration-200 ${
            dragOver
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-border hover:border-muted-foreground/30"
          }`}
        >
          <div className="flex flex-col items-center gap-2 py-10">
            <Upload className={`h-8 w-8 transition-colors ${dragOver ? "text-primary" : "text-muted-foreground"}`} />
            <p className="text-sm font-medium text-card-foreground">
              {dragOver ? "Drop your PDFs here" : "Drag & drop PDF files here"}
            </p>
            <p className="text-xs text-muted-foreground">or click a card above to get started</p>
          </div>
        </div>

        {/* Recent files */}
        <div className="w-full mt-10">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Recent Files</span>
          </div>
          <div className="flex flex-col gap-1">
            {recentFiles.map((file) => (
              <div
                key={file.name}
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-accent cursor-pointer transition-colors"
              >
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-card-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{file.path}</p>
                </div>
                <span className="text-xs text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  {file.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="mt-10 flex items-center gap-6 text-xs text-muted-foreground">
          <span><kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-mono">Ctrl+O</kbd> Open</span>
          <span><kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-mono">Ctrl+K</kbd> Commands</span>
          <span><kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-mono">Ctrl+S</kbd> Save</span>
        </div>
      </div>
    </div>
  )
}
