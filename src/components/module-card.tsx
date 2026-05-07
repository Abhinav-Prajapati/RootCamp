import { FileText, Code, Server, Shield, Database, Network } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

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

const difficultyColors = {
  Easy: "text-emerald-600",
  Medium: "text-amber-600",
  Hard: "text-red-600",
}

const typeStyles = {
  GUIDED: "bg-foreground text-background",
  CHALLENGE: "bg-muted text-foreground border border-border",
  PROJECT: "bg-muted text-foreground border border-border",
}

export function ModuleCard({
  title,
  category,
  difficulty,
  type,
  tags,
  xp,
  progress,
  icon,
}: ModuleCardProps) {
  const Icon = iconMap[icon]
  const isCompleted = progress === 100

  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-foreground/20 hover:shadow-md font-poppins">
      {/* Progress indicator */}
      {progress !== undefined && progress > 0 && (
        <div className="absolute left-0 top-0 h-1 rounded-t-xl bg-foreground" style={{ width: `${progress}%` }} />
      )}

      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-muted">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
        <span className={cn("text-xs font-medium", difficultyColors[difficulty])}>
          {difficulty}
        </span>
      </div>

      {/* Title */}
      <h3 className="mb-2 text-lg font-semibold leading-tight text-foreground">{title}</h3>

      {/* Type Badge */}
      <div className="mb-3">
        <Badge variant="secondary" className={cn("text-[10px] font-semibold tracking-wider", typeStyles[type])}>
          {type}
        </Badge>
      </div>

      {/* Tags */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-muted-foreground">{category}</span>
        <span className={cn("text-sm font-semibold", isCompleted ? "text-emerald-600" : "text-foreground")}>
          {isCompleted ? "Completed" : `+${xp} XP`}
        </span>
      </div>
    </div>
  )
}
