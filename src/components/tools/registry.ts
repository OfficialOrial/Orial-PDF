import type { ComponentType } from "react"

export interface ToolMeta {
  id: string
  label: string
  icon: string
  category: string
  description: string
  component: ComponentType<ToolPageProps>
}

export interface ToolPageProps {
  onBack?: () => void
}

export const toolMetaMap: Record<string, ToolMeta> = {}

export function registerTool(meta: ToolMeta) {
  toolMetaMap[meta.id] = meta
}

export function getToolComponent(id: string): ComponentType<ToolPageProps> | null {
  return toolMetaMap[id]?.component ?? null
}
