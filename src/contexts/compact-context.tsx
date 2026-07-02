import { createContext, useContext, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

interface CompactContextType {
  compact: boolean
  setCompact: (v: boolean) => void
}

const CompactContext = createContext<CompactContextType>({ compact: false, setCompact: () => {} })

export function CompactProvider({ children }: { children: ReactNode }) {
  const [compact, setCompact] = useState(false)
  return (
    <CompactContext.Provider value={{ compact, setCompact }}>
      <div className={cn(compact && "compact-mode")}>
        {children}
      </div>
    </CompactContext.Provider>
  )
}

export function useCompact() {
  return useContext(CompactContext)
}
