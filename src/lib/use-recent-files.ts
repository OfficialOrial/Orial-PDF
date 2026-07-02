import { useState, useCallback, useEffect } from "react"

export interface RecentFile {
  name: string
  path: string
  time: string
  timestamp: number
}

const STORAGE_KEY = "orial-pdf-recent-files"
const MAX_FILES = 20

function load(): RecentFile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return []
}

function save(files: RecentFile[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(files))
  } catch { /* ignore */ }
}

export function useRecentFiles() {
  const [files, setFiles] = useState<RecentFile[]>(load)

  useEffect(() => { save(files) }, [files])

  const addFile = useCallback((path: string) => {
    const name = path.split("\\").pop() || path.split("/").pop() || path
    const now = Date.now()
    setFiles((prev) => {
      const filtered = prev.filter((f) => f.path !== path)
      const entry: RecentFile = {
        name,
        path,
        time: formatTime(now),
        timestamp: now,
      }
      return [entry, ...filtered].slice(0, MAX_FILES)
    })
  }, [])

  const removeFile = useCallback((path: string) => {
    setFiles((prev) => prev.filter((f) => f.path !== path))
  }, [])

  const clearAll = useCallback(() => {
    setFiles([])
  }, [])

  return { files, addFile, removeFile, clearAll, count: files.length }
}

function formatTime(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "Just now"
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}
