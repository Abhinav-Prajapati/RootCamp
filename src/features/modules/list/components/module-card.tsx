import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { MagicCard } from "@/components/ui/magic-card"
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
  creatorName?: string | null
}

const typeBadgeVariants: Record<string, "default" | "secondary" | "destructive"> = {
  GUIDED: "default",
  CHALLENGE: "secondary",
  PROJECT: "destructive",
}

export function ModuleCard({
  title,
  category,
  type,
  tags,
  xp,
  progress = 0,
  creatorName,
}: ModuleCardProps) {
  const isCompleted = progress === 100
  const badgeVariant = typeBadgeVariants[type] || "default"

  return (
    <MagicCard
      className={cn(
        "h-full rounded-xl cursor-pointer",
        "transition-all duration-300 hover:-translate-y-1",
      )}
      gradientColor="rgba(255,255,255,0.03)"
      gradientOpacity={0.8}
    >
      {/* Card content */}
      <div className="relative flex h-full flex-col p-5">

        {/* Header: Badge + XP */}
        <div className="flex items-center justify-between mb-4">
          <Badge variant={badgeVariant}>{type}</Badge>
          <span className="text-xs text-muted-foreground font-mono">{xp} XP</span>
        </div>

        {/* Title */}
        <h3 className="text-base font-medium text-foreground group-hover:text-foreground/80 transition-colors duration-300 mb-3 leading-snug">
          {title}
        </h3>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] text-muted-foreground/70 bg-muted/30 border border-border/40 rounded px-1.5 py-0.5"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Spacer */}
        <div className="mt-auto" />

        {/* Footer: category + progress */}
        <div className="pt-3 border-t border-border/20 space-y-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] tracking-widest text-muted-foreground uppercase">
              {category}
            </span>
            {isCompleted ? (
              <div className="flex items-center gap-1">
                <Check className="size-3 text-emerald-400" />
                <span className="text-[10px] tracking-wider text-emerald-400 font-medium">Done</span>
              </div>
            ) : (
              <span className="text-[10px] text-muted-foreground font-mono">{progress}%</span>
            )}
          </div>

          {/* Creator info */}
          {creatorName && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground/60">by</span>
              <span className="text-[10px] text-muted-foreground/80 font-medium truncate max-w-[120px]">
                {creatorName}
              </span>
            </div>
          )}

          {/* Linear progress bar */}
          <div className="h-1 w-full rounded-full bg-muted/50 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700 ease-out",
                isCompleted ? "bg-emerald-400" : "bg-foreground/40"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </MagicCard>
  )
}