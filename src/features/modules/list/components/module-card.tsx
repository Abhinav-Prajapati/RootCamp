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
          paths={JSON.parse(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","37","12"],["L","0% + 59","12"],["L","0% + 85","0% + 33"],["L","79","0% + 12"],["L","50% - 3","12"],["L","50% + 16","30"],["L","100% - 35","30"],["L","100% - 16","47"],["L","100% - 16","100% - 47.05882352941177%"],["L","100% - 8","100% - 44.85294117647059%"],["L","100% - 9","100% - 16.666666666666668%"],["L","100% - 17","100% - 14.705882352941176%"],["L","100% - 17","100% - 30"],["L","100% - 34","100% - 12"],["L","50% + 13","100% - 12"],["L","50% + 15","100% - 26"],["L","50% - 11","100% - 12"],["L","37","100% - 12"],["L","19","100% - 30"],["L","19","0% + 50.490196078431374%"],["L","10","0% + 48.529411764705884%"],["L","10","0% + 20.098039215686274%"],["L","0% + 19.000000000000004","0% + 18.38235294117647%"],["L","19","29"],["L","37","12"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","50% + 10","15"],["L","50% + 19","15"],["L","50% + 24","0% + 20"],["L","50% + 16","0% + 20"],["L","50% + 10","15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","50% + 25","15"],["L","50% + 34","15"],["L","50% + 40","0% + 21"],["L","50% + 31","0% + 21"],["L","50% + 25","15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-4-stroke)","fill":"var(--color-frame-4-fill)"},"path":[["M","50% + 40","15"],["L","50% + 52","15"],["L","50% + 61","0% + 23"],["L","50% + 49","0% + 23"],["L","50% + 40","15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-5-stroke)","fill":"var(--color-frame-5-fill)"},"path":[["M","36","3"],["L","0% + 58","0"],["L","0% + 84","0% + 40"],["L","81","0% + 0"],["L","50% - 1","4"],["L","50% + 5","6"],["L","50% + 54","7"],["L","50% + 74","23"],["L","100% - 32","21"],["L","100% - 8","42"],["L","100% - 9","100% - 52.450980392156865%"],["L","100% + 0","100% - 50.245098039215684%"],["L","100% + 0","100% - 15.196078431372548%"],["L","100% - 7","100% - 13.480392156862745%"],["L","100% - 7","100% - 27"],["L","100% - 29","100% - 3"],["L","50% + 14","100% + 0"],["L","50% + 21","100% - 31"],["L","50% - 13","100% + 0"],["L","37","100% - 4"],["L","11","100% - 28"],["L","10","0% + 55.3921568627451%"],["L","0","0% + 52.94117647058823%"],["L","1","0% + 18.627450980392158%"],["L","11","0% + 16.666666666666668%"],["L","11","25"],["L","36","3"]]}]'
          )}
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