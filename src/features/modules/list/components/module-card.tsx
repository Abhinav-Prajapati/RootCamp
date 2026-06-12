import { CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { BorderBeam } from "@/components/ui/border-beam"
import { MagicCard } from "@/components/ui/magic-card"
import { AnimatedCircularProgressBar } from "@/components/ui/animated-circular-progress-bar"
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
  progress = 0,
}: ModuleCardProps) {
  const isCompleted = progress === 100
  const badgeVariant = typeBadgeVariants[type] || "default"

  return (
    <MagicCard
      className={cn(
        "h-full min-h-70 rounded-xl cursor-pointer",
        "transition-all duration-300 hover:-translate-y-1",
      )}
      gradientColor="rgba(255,255,255,0.03)"
      gradientOpacity={0.8}
    >
      {/* Border Beam on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-50 pointer-events-none rounded-xl overflow-hidden">
        <BorderBeam
          size={100}
          duration={8}
          colorFrom="#9E7AFF"
          colorTo="#FE8BBB"
          borderWidth={1.5}
        />
      </div>

      {/* Card content */}
      <div className="relative flex h-full flex-col p-6 pt-8">

        {/* Header Badge */}
        <div className="mb-6">
          <Badge variant={badgeVariant}>{type}</Badge>
        </div>

        {/* Title */}
        <h3 className="mb-5 text-xl font-medium tracking-wide text-foreground group-hover:text-foreground/80 transition-colors duration-300">
          {title}
        </h3>

        {/* Tags */}
        <div className="mb-auto flex flex-wrap gap-3">
          {tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Bottom Section Divider */}
        <div className="my-5 h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />

        {/* Footer Area */}
        <div className="flex items-end justify-between">

          {/* Category & Progress Bar */}
          <div className="flex flex-col gap-2 w-1/2">
            <span className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
              {category}
            </span>

            {progress !== undefined && !isCompleted && (
              <AnimatedCircularProgressBar
                value={progress}
                gaugePrimaryColor="rgba(255,255,255,0.8)"
                gaugeSecondaryColor="rgba(255,255,255,0.1)"
                className="size-14 text-sm [&>span]:text-xs"
              />
            )}
          </div>

          {/* XP / Status */}
          <div className="flex items-center gap-1.5">
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm font-bold tracking-widest text-green-500">
                  COMPLETED
                </span>
              </>
            ) : (
              <span className="text-sm font-bold tracking-widest text-muted-foreground">
                {progress}%
              </span>
            )}
          </div>

        </div>
      </div>
    </MagicCard>
  )
}