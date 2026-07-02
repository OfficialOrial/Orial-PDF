import type { ComponentType } from "react"
import { MergePdf } from "./merge-pdf"
import { SplitPdf } from "./split-pdf"
import { CompressPdf } from "./compress-pdf"
import { ConvertPdf } from "./convert-pdf"
import { OcrPdf } from "./ocr-pdf"
import { EditPdf } from "./edit-pdf"
import { ReorderPdf } from "./reorder-pdf"
import { ProtectPdf } from "./protect-pdf"
import { SignPdf } from "./sign-pdf"
import { RotatePdf } from "./rotate-pdf"
import { ComparePdf } from "./compare-pdf"
import { BatchProcess } from "./batch-process"
import { ExtractPages } from "./extract-pages"
import { RemovePassword } from "./remove-password"
import { ChangePermissions } from "./change-permissions"
import { AddWatermark } from "./add-watermark"
import { PdfView } from "@/components/pdf-view"

interface ToolPageProps {
  onBack?: () => void
}

const toolComponents: Record<string, ComponentType<ToolPageProps>> = {
  "PDF Viewer": () => <PdfView />,
  "Merge PDF": MergePdf,
  "Split PDF": SplitPdf,
  "Compress PDF": CompressPdf,
  "Convert": ConvertPdf,
  "OCR PDF": OcrPdf,
  "Edit PDF": EditPdf,
  "Organize PDF": ReorderPdf,
  "Protect PDF": ProtectPdf,
  "Add Password": ProtectPdf,
  "Sign PDF": SignPdf,
  "Rotate PDF": RotatePdf,
  "Extract Pages": ExtractPages,
  "Remove Password": RemovePassword,
  "Change Permissions": ChangePermissions,
  "Add Watermark": AddWatermark,
  "Compare PDF": ComparePdf,
  "Batch Processing": BatchProcess,
}

export function getToolComponent(toolName: string): ComponentType<ToolPageProps> | null {
  return toolComponents[toolName] ?? null
}

export { MergePdf, SplitPdf, CompressPdf, ConvertPdf, OcrPdf, EditPdf, ReorderPdf, ProtectPdf, SignPdf, RotatePdf, ComparePdf, BatchProcess, ExtractPages, RemovePassword, ChangePermissions, AddWatermark }
