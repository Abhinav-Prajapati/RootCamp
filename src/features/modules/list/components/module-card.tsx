import { FileText, Code, Server, Shield, Database, Network, Zap, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Frame } from "@/components/ui/frame" // Ensure this path is correct
import { cn } from "@/lib/utils"
import { twMerge } from "tailwind-merge"

interface ModuleCardProps {
  title: string
  category: string
  difficulty: "Easy" | "Medium" | "Hard"
  type: "GUIDED" | "CHALLENGE" | "PROJECT"
  tags: string[]
  xp: number
  progress?: number
  icon: "file" | "code" | "server" | "shield" | "database" | "network"
}

const iconMap = {
  file: FileText,
  code: Code,
  server: Server,
  shield: Shield,
  database: Database,
  network: Network,
}

// Keeping the glow colors for the badge based on type
const typeStyles = {
  GUIDED: "border-primary/50 bg-primary/10 text-primary shadow-[0_0_10px_rgba(var(--color-primary),0.2)]",
  CHALLENGE: "border-accent/50 bg-accent/10 text-accent shadow-[0_0_10px_rgba(var(--color-accent),0.2)]",
  PROJECT: "border-purple-500/50 bg-purple-500/10 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.2)]",
}

export function ModuleCard({
  title,
  category,
  type,
  tags,
  xp,
  progress,
  icon,
}: ModuleCardProps) {
  const Icon = iconMap[icon] || Code
  const isCompleted = progress === 100

  return (
    <div className="group relative flex h-full min-h-[280px] flex-col transition-all duration-300 hover:-translate-y-1">

      {/* BACKGROUND COSMIC FRAME */}
      <div
        className={twMerge([
          "absolute inset-0 z-0 size-full transition-all duration-300",
          "group-hover:drop-shadow-[0_0_20px_rgba(var(--color-primary),0.15)]",
          "[--color-frame-1-stroke:var(--color-primary)]/50",
          "group-hover:[--color-frame-1-stroke:var(--color-primary)]",
          "[--color-frame-1-fill:var(--color-primary)]/5",
          "group-hover:[--color-frame-1-fill:var(--color-primary)]/10",
          "[--color-frame-2-stroke:var(--color-accent)]",
          "[--color-frame-2-fill:var(--color-accent)]/20",
          "[--color-frame-3-stroke:var(--color-accent)]",
          "[--color-frame-3-fill:var(--color-accent)]/20",
          "[--color-frame-4-stroke:var(--color-accent)]",
          "[--color-frame-4-fill:var(--color-accent)]/20",
          "[--color-frame-5-stroke:var(--color-primary)]/23",
          "[--color-frame-5-fill:transparent]",
        ])}
      >
        <Frame
          className="drop-shadow-2xl drop-shadow-primary/50 w-full h-full"
          paths={JSON.parse(`[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","16","0"],["L","100%","0"],["L","100%","100% - 16"],["L","100% - 16","100%"],["L","0","100%"],["L","0","16"],["L","16","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","30","4"],["L","70","4"]]}]`)}
        />
      </div>

      {/* FOREGROUND CONTENT */}
      {/* Adjust padding (pt-12 px-8 pb-8) so content clears the angled SVG corners */}
      <div className="relative z-10 flex h-full flex-col pt-12 px-8 pb-8">

        {/* Progress Bar overlaying top area (Optional depending on how you want it inside the frame) */}
        {progress !== undefined && progress > 0 && (
          <div className="absolute left-8 right-8 top-6 h-[2px] bg-primary/10 overflow-hidden">
            <div
              className={cn(
                "h-full shadow-[0_0_10px_rgba(var(--color-primary),0.8)] transition-all duration-1000",
                isCompleted ? "bg-accent shadow-[0_0_10px_rgba(var(--color-accent),0.8)]" : "bg-primary"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] font-mono tracking-widest uppercase backdrop-blur-sm",
              typeStyles[type]
            )}
          >
            {type}
          </Badge>
        </div>

        {/* Title */}
        <h3 className="mb-4 text-lg font-bold leading-tight tracking-wide text-foreground group-hover:text-primary group-hover:text-shadow-sm group-hover:text-shadow-primary transition-all duration-300">
          {title}
        </h3>

        {/* Tags */}
        <div className="mb-6 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-primary/70 transition-colors group-hover:border-primary/40 group-hover:text-primary"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-primary/10 pt-4">
          <span className="text-xs font-mono uppercase tracking-widest text-foreground/50">
            {category}
          </span>

          <div className="flex items-center gap-1.5">
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-accent drop-shadow-accent" />
                <span className="text-sm font-bold tracking-widest text-accent text-shadow-sm text-shadow-accent uppercase">
                  Secured
                </span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 text-primary drop-shadow-primary" />
                <span className="text-sm font-bold tracking-widest text-primary text-shadow-sm text-shadow-primary">
                  +{xp} XP
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}