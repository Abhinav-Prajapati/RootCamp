import { Check, Tag } from "lucide-react"
import { cn } from "@/lib/utils"

interface ModuleCardProps {
  title: string
  category?: string
  difficulty?: "Easy" | "Medium" | "Hard" | string
  type?: "GUIDED" | "CHALLENGE" | "PROJECT" | string
  tags?: string[]
  xp?: number
  progress?: number
  creatorName?: string | null
  themeColor?: string | null
  imageUrl?: string | null
  hideProgress?: boolean
  footerActions?: React.ReactNode
  headerActions?: React.ReactNode
}

export function ModuleCard({
  title,
  type = "GUIDED",
  tags = [],
  xp = 0,
  progress = 0,
  creatorName,
  themeColor = "#10b981",
  imageUrl,
  hideProgress,
  footerActions,
  headerActions,
}: ModuleCardProps) {
  const isCompleted = progress === 100
  const color = themeColor || "#10b981"

  return (
    <div
      className={cn(
        "group relative h-full min-h-[240px] rounded-xl cursor-pointer overflow-hidden",
        "bg-card/90 border border-white/10",
        "transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-lg",
      )}
    >
      {/* Dynamic Background Glow */}
      <div
        className="absolute inset-y-0 right-0 w-[80%] pointer-events-none opacity-15 transition-opacity duration-300 group-hover:opacity-25"
        style={{
          background: `radial-gradient(ellipse at right center, ${color} 0%, transparent 70%)`
        }}
      />

      {/* Background Image Illustration using CSS Mask */}
      {imageUrl && (
        <div
          className="absolute right-4 bottom-8 h-[65%] w-[60%] pointer-events-none opacity-[0.30] transition-opacity duration-300 group-hover:opacity-45"
          style={{
            backgroundColor: color,
            WebkitMaskImage: `url(${imageUrl})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'bottom right',
            maskImage: `url(${imageUrl})`,
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'bottom right',
          }}
        />
      )}

      {/* Card content */}
      <div className="relative flex h-full flex-col justify-between p-5 sm:p-6 z-10">

        <div>
          {/* Header: Badge + XP */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div
                className="font-mono px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: `${color}20`,
                  color: color,
                  border: `1px solid ${color}40`
                }}
              >
                {type}
              </div>
              {headerActions}
            </div>
            <span className="font-mono text-xs text-muted-foreground font-semibold tracking-wide flex items-center gap-1.5 tabular-nums">
              {xp} XP
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-foreground group-hover:text-foreground/90 transition-colors duration-300 mb-4 leading-snug pr-8">
            {title}
          </h3>

          {/* Tags + Creator */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Tag className="size-3.5 text-foreground/60 shrink-0" />
              <div className="flex flex-wrap gap-1.5">
                {tags.length > 0 ? tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono px-2 py-0.5 rounded-full text-xs uppercase tracking-widest text-muted-foreground/80 font-medium border bg-transparent"
                    style={{ borderColor: `${color}80` }}
                  >
                    {tag}
                  </span>
                )) : (
                  <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground/50 font-medium">
                    NO TAGS
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground/60 tracking-wider font-semibold">By</span>
              <span className="text-xs text-muted-foreground/90 font-medium truncate max-w-[120px]">
                {creatorName || "RootCamp"}
              </span>
            </div>
          </div>
        </div>

        {(!hideProgress || footerActions) && (
          <div className="pt-3.5 border-t border-border/30 mt-5">
            {!hideProgress && (
              <div className="flex items-center gap-3 w-full">
                <div className="h-1.5 flex-1 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${progress}%`,
                      backgroundColor: color,
                    }}
                  />
                </div>
                <div className="shrink-0 flex items-center justify-end" style={{ width: isCompleted ? '3.5rem' : '2rem' }}>
                  {isCompleted ? (
                    <div className="flex items-center gap-1">
                      <Check className="size-3" style={{ color }} />
                      <span className="font-mono text-xs tracking-wider font-bold uppercase" style={{ color }}>Done</span>
                    </div>
                  ) : (
                    <span className="font-mono text-xs font-bold tabular-nums" style={{ color }}>{progress}%</span>
                  )}
                </div>
              </div>
            )}
            {footerActions && (
              <div className={cn("flex justify-end w-full", !hideProgress && "mt-3")}>
                {footerActions}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}