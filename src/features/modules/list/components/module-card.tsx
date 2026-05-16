import { Zap, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Frame } from "@/components/ui/frame"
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
}: ModuleCardProps) {
  const isCompleted = progress === 100
  const badgeVariant = typeBadgeVariants[type] || "default"

  return (
    <div className="font-orbitron group relative flex h-full min-h-70 w-full flex-col transition-all duration-300 hover:-translate-y-1">

      {/* BACKGROUND COSMIC FRAME */}
      <div
        className={twMerge([
          "absolute inset-0 z-0 size-full transition-all duration-500",
          "group-hover:drop-shadow-[0_0_20px_rgba(var(--color-primary),0.15)]",
          "[--color-frame-1-stroke:var(--color-primary)]/50",
          "group-hover:[--color-frame-1-stroke:var(--color-primary)]/80",
          "[--color-frame-1-fill:transparent]",
        ])}
      >
        <Frame
          className="w-full h-full"
          paths={JSON.parse(`[
            {
              "show":true,
              "style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},
              "path":[
                ["M","24","0"],
                ["L","120","0"],
                ["L","136","16"],
                ["L","100% - 16","16"],
                ["L","100%","32"],
                ["L","100%","100% - 24"],
                ["L","100% - 24","100%"],
                ["L","24","100%"],
                ["L","0","100% - 24"],
                ["L","0","24"],
                ["L","24","0"]
              ]
            }
          ]`)}
        />

        {/* Decorative HUD accents */}
        <div className="absolute top-6 right-10 flex gap-1 opacity-50 group-hover:opacity-100 transition-opacity">
          <div className="h-1 w-4 bg-primary/60 skew-x-[-45deg]" />
          <div className="h-1 w-1 bg-primary/60 skew-x-[-45deg]" />
          <div className="h-1 w-1 bg-primary/60 skew-x-[-45deg]" />
        </div>
      </div>

      {/* FOREGROUND CONTENT */}
      {/* Reduced padding from p-10 pt-12 to p-6 pt-8 */}
      <div className="relative z-10 flex h-full flex-col p-6 pt-8">

        {/* Header Badge */}
        <div className="mb-6">
          <Badge variant={badgeVariant}>{type}</Badge>
        </div>

        {/* Title: Reduced text size from text-2xl/3xl to text-xl */}
        <h3 className="mb-5 text-xl font-orbitron font-medium tracking-wide text-white group-hover:text-primary transition-colors duration-300 drop-shadow-md">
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
        <div className="my-5 h-px w-full bg-linear-to-r from-primary/10 via-primary/30 to-primary/10 relative">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-0.5 bg-primary/50" />
        </div>

        {/* Footer Area */}
        <div className="flex items-end justify-between">

          {/* Category & Progress Bar */}
          <div className="flex flex-col gap-2 w-1/2">
            <span className="text-[10px] font-orbitron tracking-[0.3em] text-foreground/60 uppercase">
              {category}
            </span>

            {progress !== undefined && (
              <div className="h-0.5 w-full max-w-30 bg-primary/10 relative overflow-hidden mt-1">
                <div
                  className={cn(
                    "absolute top-0 left-0 h-full transition-all duration-1000",
                    isCompleted
                      ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,1)]" // TODO : turn this into to progress bar
                      : "bg-primary shadow-[0_0_10px_rgba(var(--color-primary),1)]"
                  )}
                  style={{ width: `${Math.max(progress, 5)}%` }}
                />
              </div>
            )}
          </div>

          {/* XP / Status */}
          <div className="flex items-center gap-1.5">
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                <span className="text-sm font-orbitron font-bold tracking-widest text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]">
                  SECURED
                </span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 text-primary fill-primary/20 drop-shadow-[0_0_8px_rgba(var(--color-primary),0.8)]" />
                <span className="text-sm font-orbitron font-bold tracking-widest text-primary drop-shadow-[0_0_8px_rgba(var(--color-primary),0.8)]">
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