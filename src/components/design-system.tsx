import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import {
  Sun, Moon, Maximize2, Search,
  ChevronRight, X, ArrowUpRight
} from "lucide-react"

function Toggle({ checked }: { checked: boolean }) {
  return (
    <div className={cn(
      "relative h-5 w-9 rounded-full transition-all duration-200",
      checked ? "bg-foreground" : "bg-border"
    )}>
      <div className={cn(
        "absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background shadow-sm transition-all duration-200",
        checked ? "translate-x-4" : ""
      )} />
    </div>
  )
}

export function DesignSystem() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-10 py-10 space-y-12">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-card-foreground">Design System</h1>
          <p className="text-sm text-muted-foreground mt-1">Orial PDF — Component Library & Style Guide</p>
        </div>

        {/* Typography */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Typography</p>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-4xl font-bold tracking-tight">Heading 1 (32px Bold)</p>
                <p className="text-xs text-muted-foreground mt-1">Used for page titles</p>
              </div>
              <div>
                <p className="text-2xl font-bold tracking-tight">Heading 2 (24px Bold)</p>
                <p className="text-xs text-muted-foreground mt-1">Used for section headers</p>
              </div>
              <div>
                <p className="text-xl font-semibold tracking-tight">Heading 3 (20px Semibold)</p>
                <p className="text-xs text-muted-foreground mt-1">Used for card titles</p>
              </div>
              <div>
                <p className="text-base font-medium">Body (14px Medium)</p>
                <p className="text-xs text-muted-foreground mt-1">Standard body text</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Caption (12px) — Secondary text, timestamps, metadata</p>
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground/60">Overline (11px uppercase) — Section labels</p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Buttons */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Buttons</p>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="default">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="link">Link</Button>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="default" size="sm">Small</Button>
                <Button variant="default" size="md">Default</Button>
                <Button variant="default" size="lg">Large</Button>
                <Button variant="default" disabled>Disabled</Button>
                <Button variant="default" loading>Loading</Button>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="default" size="icon"><Sun className="h-4 w-4" /></Button>
                <Button variant="secondary" size="icon"><Moon className="h-4 w-4" /></Button>
                <Button variant="outline" size="icon"><Search className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon"><X className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Cards */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Cards</p>
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Standard Card</CardTitle>
                <CardDescription>With description text underneath the title for context.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-card-foreground">Card content area with proper padding.</p>
              </CardContent>
            </Card>
            <Card className="border-ring/30 shadow-sm">
              <CardHeader>
                <CardTitle>Elevated Card</CardTitle>
                <CardDescription>Hover effect with ring highlight.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-card-foreground">Interactive cards get a subtle ring on hover.</p>
              </CardContent>
            </Card>
            <Card className="bg-accent">
              <CardHeader>
                <CardTitle>Accent Card</CardTitle>
                <CardDescription>Used for active selections.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-card-foreground">Highlighted with accent background.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Badges */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Badges</p>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="error">Error</Badge>
            <Badge className="bg-foreground text-background">Accent</Badge>
            <Badge variant="outline" className="text-[9px]">Small tag</Badge>
          </div>
        </section>

        {/* Form controls */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Form Controls</p>
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-wrap gap-6 items-center">
                {/* Toggle */}
                <div className="flex items-center gap-3">
                  <Toggle checked={true} />
                  <span className="text-xs text-card-foreground">Toggle On</span>
                </div>
                <div className="flex items-center gap-3">
                  <Toggle checked={false} />
                  <span className="text-xs text-card-foreground">Toggle Off</span>
                </div>

                {/* Segmented control */}
                <div className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
                  {["A", "B", "C"].map((opt) => (
                    <button
                      key={opt}
                      className={cn(
                        "rounded-md px-3 py-1 text-xs font-medium transition-all",
                        opt === "B" ? "bg-secondary text-card-foreground shadow-sm" : "text-muted-foreground"
                      )}
                    >{opt}</button>
                  ))}
                </div>

                {/* Input */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-48 h-9 rounded-lg border border-border bg-card pl-8 pr-3 text-sm text-card-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <Progress value={65} className="h-1.5" />
                <Progress value={100} className="h-1.5" />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Spacing & elevation */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Elevation & Radius</p>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Flat", cls: "shadow-none" },
              { label: "Subtle", cls: "shadow-sm" },
              { label: "Elevated", cls: "shadow-md" },
              { label: "Modal", cls: "shadow-lg" },
            ].map((e) => (
              <div key={e.label} className={cn("rounded-xl border border-border bg-card p-5 text-center", e.cls)}>
                <p className="text-sm font-medium text-card-foreground">{e.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{e.cls}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-4 mt-4">
            {[
              { label: "Rounded", cls: "rounded-md" },
              { label: "Medium", cls: "rounded-lg" },
              { label: "Large", cls: "rounded-xl" },
              { label: "XLarge", cls: "rounded-2xl" },
            ].map((e) => (
              <div key={e.label} className={cn("border border-border bg-card p-5 text-center", e.cls)}>
                <p className="text-sm font-medium text-card-foreground">{e.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{e.cls}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Color swatches */}
        <section>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Colors</p>
          <div className="grid grid-cols-6 gap-3">
            {[
              { label: "Background", var: "bg-background border" },
              { label: "Card", var: "bg-card border" },
              { label: "Primary", var: "bg-primary border" },
              { label: "Secondary", var: "bg-secondary border" },
              { label: "Accent", var: "bg-accent border" },
              { label: "Muted", var: "bg-muted border" },
              { label: "Border", var: "bg-border border" },
              { label: "Foreground", var: "bg-foreground text-background border" },
              { label: "Card Fore", var: "bg-card-foreground text-background border" },
              { label: "Muted Fore", var: "bg-muted-foreground text-background border" },
              { label: "Destructive", var: "bg-destructive text-destructive-foreground border" },
              { label: "Ring", var: "bg-ring text-background border" },
            ].map((c) => (
              <div key={c.label} className={cn("rounded-lg h-16 flex items-center justify-center text-[10px] font-medium", c.var)}>
                {c.label}
              </div>
            ))}
          </div>
        </section>

        {/* Micro-interactions hint */}
        <section className="pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/60 mb-4">Micro-interactions</p>
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-6">
                {[
                  { icon: ArrowUpRight, label: "Hover Scale", desc: "Buttons scale to 0.98 on press" },
                  { icon: Maximize2, label: "Panel Transitions", desc: "200ms ease opacity + translateY" },
                  { icon: ChevronRight, label: "Sidebar Collapse", desc: "300ms ease-in-out width" },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary shrink-0">
                        <Icon className="h-4 w-4 text-card-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-card-foreground">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
