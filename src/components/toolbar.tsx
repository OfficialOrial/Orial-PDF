import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { useTheme } from "@/contexts/theme-context"
import {
  Save, Undo2, Redo2, Search, ZoomIn, ZoomOut,
  Printer, RotateCcw, Maximize2, Sun, Moon, Command
} from "lucide-react"

interface ToolbarProps {
  zoom?: number
  onZoomIn?: () => void
  onZoomOut?: () => void
  onSave?: () => void
  onUndo?: () => void
  onRedo?: () => void
  onSearch?: () => void
  onPrint?: () => void
}

export function Toolbar({
  zoom = 100,
  onZoomIn,
  onZoomOut,
  onSave,
  onUndo,
  onRedo,
  onSearch,
  onPrint,
}: ToolbarProps) {
  const { theme, toggleTheme } = useTheme()

  const iconButton = (label: string, icon: React.ReactNode, onClick?: () => void) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" onClick={onClick} aria-label={label}>
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )

  return (
    <TooltipProvider delayDuration={250}>
      <header className="flex h-13 items-center gap-1 border-b border-border bg-background px-3 shrink-0">
        {/* File operations */}
        <div className="flex items-center gap-0.5">
          {iconButton("Save (Ctrl+S)", <Save className="h-4 w-4" />, onSave)}
          {iconButton("Undo (Ctrl+Z)", <Undo2 className="h-4 w-4" />, onUndo)}
          {iconButton("Redo (Ctrl+Y)", <Redo2 className="h-4 w-4" />, onRedo)}
        </div>

        <div className="mx-2 h-5 w-px bg-border" />

        {/* View controls */}
        <div className="flex items-center gap-0.5">
          {iconButton("Zoom Out", <ZoomOut className="h-4 w-4" />, onZoomOut)}
          <div className="flex items-center justify-center min-w-[52px]">
            <span className="text-xs font-medium text-card-foreground tabular-nums">{zoom}%</span>
          </div>
          {iconButton("Zoom In", <ZoomIn className="h-4 w-4" />, onZoomIn)}
          {iconButton("Fit to Width", <Maximize2 className="h-4 w-4" />)}
          {iconButton("Rotate View", <RotateCcw className="h-4 w-4" />)}
        </div>

        <div className="mx-2 h-5 w-px bg-border" />

        {/* Tools */}
        <div className="flex items-center gap-0.5">
          {iconButton("Search (Ctrl+F)", <Search className="h-4 w-4" />, onSearch)}
          {iconButton("Print (Ctrl+P)", <Printer className="h-4 w-4" />, onPrint)}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right section */}
        <div className="flex items-center gap-1">
          {iconButton(
            theme === "dark" ? "Switch to Light" : "Switch to Dark",
            theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
            toggleTheme
          )}

          <div className="ml-1 flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <Command className="h-3 w-3" />
            <span className="tabular-nums">No file open</span>
          </div>
        </div>
      </header>
    </TooltipProvider>
  )
}
