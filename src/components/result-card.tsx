import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { CheckCircle2, AlertCircle, Download, FolderOpen } from "lucide-react"
import { downloadResult, openResultFolder } from "@/lib/types"

interface ResultCardProps {
  success: boolean
  message: string
  outputPath?: string
}

export function ResultCard({ success, message, outputPath }: ResultCardProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 duration-200">
      <div className={cn(
        "rounded-lg border p-4",
        success ? "border-border bg-card" : "border-border bg-card"
      )}>
        <div className="flex items-start gap-3">
          <div className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg shrink-0",
            success ? "bg-foreground text-background" : "bg-destructive/10 text-destructive"
          )}>
            {success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className={cn("text-sm font-semibold", success ? "text-card-foreground" : "text-destructive")}>
              {success ? "Complete" : "Failed"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 break-words">{message}</p>
            {success && outputPath && (
              <div className="flex items-center gap-2 mt-3">
                <Button size="xs" onClick={() => downloadResult(outputPath)}>
                  <Download className="h-3.5 w-3.5" />Download
                </Button>
                <Button variant="outline" size="xs" onClick={() => openResultFolder(outputPath)}>
                  <FolderOpen className="h-3.5 w-3.5" />Open Folder
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
