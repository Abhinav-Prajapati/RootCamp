import { Check, Tag } from "lucide-react"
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
  creatorName?: string | null
  themeColor?: string | null
  imageUrl?: string | null
}

export function ModuleCard({
  title,
  type,
  tags,
  xp,
  progress = 0,
  creatorName,
  themeColor = "#10b981",
  imageUrl,
}: ModuleCardProps) {
  const isCompleted = progress === 100
  const color = themeColor || "#10b981"

  return (
    <MagicCard
      className={cn(
        "h-full rounded-xl cursor-pointer",
        "transition-all duration-300 hover:-translate-y-1",
      )}
      gradientColor="rgba(255,255,255,0.03)"
      gradientOpacity={0.8}
    >
      {/* Dynamic Background Effects */}
      <div
        className="absolute inset-y-0 right-0 w-[80%] rounded-xl pointer-events-none opacity-20 transition-opacity duration-300 group-hover:opacity-30"
        style={{
          background: `radial-gradient(ellipse at right center, ${color} 0%, transparent 70%)`
        }}
      />

      {/* Background Image Illustration using CSS Mask */}
      {imageUrl && (
        <div
          className="absolute right-2 bottom-4 h-[80%] w-[65%] pointer-events-none opacity-[0.35] transition-opacity duration-300 group-hover:opacity-50"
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
      <div className="relative flex h-full flex-col p-5 z-10">

        {/* Header: Badge + XP */}
        <div className="flex items-center justify-between mb-4">
          <div
            className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider"
            style={{
              backgroundColor: `${color}20`, // 20% opacity hex
              color: color,
              border: `1px solid ${color}40`
            }}
          >
            {type}
          </div>
          <span className="text-xs text-muted-foreground font-semibold tracking-wide flex items-center gap-1.5">
            {xp} XP
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-medium text-foreground group-hover:text-foreground/90 transition-colors duration-300 mb-3 leading-snug w-[70%]">
          {title}
        </h3>

        {/* Spacer */}
        <div className="mt-auto" />

        {/* Footer: Tags + Creator + Progress */}
        <div className="pt-3 border-t border-border/20 space-y-3 mt-2">
          {/* Tags */}
          <div className="flex items-center gap-2">
            <Tag className="size-3.5 text-foreground/60" />
            <div className="flex flex-wrap gap-1.5">
              {tags.length > 0 ? tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-[1px] rounded-full text-[10px] uppercase tracking-widest text-muted-foreground/80 font-medium border bg-transparent"
                  style={{ borderColor: `${color}80` }}
                >
                  {tag}
                </span>
              )) : (
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground/50 font-medium">
                  NO TAGS
                </span>
              )}
            </div>
          </div>

          {/* Creator info */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground/60 tracking-wider font-semibold">By</span>
            <span className="text-xs text-muted-foreground/90 font-medium truncate max-w-[120px]">
              {creatorName || "RootCamp"}
            </span>
          </div>

          {/* Progress Row: Text on Left, Bar on Right */}
          <div className="flex items-center gap-3 w-full">

            {/* Linear progress bar */}
            <div className="h-1.5 flex-1 rounded-full bg-muted/40 overflow-hidden shadow-inner relative">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(currentColor,0.5)]"
                style={{
                  width: `${progress}%`,
                  backgroundColor: color,
                }}
              />
            </div>

            {/* Percentage / Done text */}
            <div className="shrink-0 flex items-center justify-end" style={{ width: isCompleted ? '3.5rem' : '2rem' }}>
              {isCompleted ? (
                <div className="flex items-center gap-1">
                  <Check className="size-3" style={{ color }} />
                  <span className="text-[11px] tracking-wider font-bold uppercase" style={{ color }}>Done</span>
                </div>
              ) : (
                <span className="text-xs font-bold" style={{ color }}>{progress}%</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </MagicCard>
  )
}