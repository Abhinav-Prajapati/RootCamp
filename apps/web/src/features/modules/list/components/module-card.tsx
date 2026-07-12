import { Check } from "lucide-react"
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
        "group relative cursor-pointer overflow-hidden min-h-[150px]",
        "bg-card/90 border border-white/10",
        "transition-all duration-300 hover:border-white/20 hover:shadow-lg",
      )}
    >
      {/* Dynamic Background Glow */}
      <div
        className="absolute inset-y-0 right-0 w-[70%] pointer-events-none opacity-15 transition-opacity duration-300 group-hover:opacity-25"
        style={{
          background: `radial-gradient(ellipse at right center, ${color} 0%, transparent 70%)`
        }}
      />

      {/* Type pill — flush top-right corner */}
      <div
        className="absolute top-0 right-0 z-20 font-mono px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase pointer-events-none"
        style={{
          backgroundColor: `${color}25`,
          color: color,
          borderLeft: `1px solid ${color}40`,
          borderBottom: `1px solid ${color}40`,
        }}
      >
        {type}
      </div>

      {/* Background Image Illustration using CSS Mask */}
      {imageUrl && (
        <div
          className="absolute right-3 inset-y-0 my-auto h-[80%] w-[35%] pointer-events-none opacity-[0.28] transition-opacity duration-300 group-hover:opacity-40"
          style={{
            backgroundColor: color,
            WebkitMaskImage: `url(${imageUrl})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center right',
            maskImage: `url(${imageUrl})`,
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'center right',
          }}
        />
      )}

      {/* Card content */}
      <div className="relative flex h-full flex-col justify-between px-5 py-4 z-10">

        <div>
          {/* Title */}
          <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground group-hover:text-foreground/90 transition-colors duration-300 leading-snug pr-[40%]">
            {title}
          </h3>
          {/* Creator */}
          <span className="text-[10px] text-muted-foreground/60 font-medium mt-0.5 block">
            By {creatorName || "RootCamp"}
          </span>
        </div>

        <div className="pt-2 border-t border-border/30 mt-2 flex items-center justify-between gap-3">
          {/* Left: progress bar (half width) */}
          {!hideProgress ? (
            <div className="flex items-center gap-2 w-1/2">
              <div className="h-1 flex-1 bg-muted/40 overflow-hidden">
                <div
                  className="h-full transition-all duration-700 ease-out"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
              <div className="shrink-0 flex items-center">
                {isCompleted ? (
                  <div className="flex items-center gap-1">
                    <Check className="size-3" style={{ color }} />
                    <span className="font-mono text-[10px] tracking-wider font-bold uppercase" style={{ color }}>Done</span>
                  </div>
                ) : (
                  <span className="font-mono text-[10px] font-bold tabular-nums" style={{ color }}>{progress}%</span>
                )}
              </div>
            </div>
          ) : (
            <div />
          )}

          {/* Right: actions */}
          {(footerActions || headerActions) && (
            <div className="flex items-center gap-2 ml-auto">
              {footerActions}
              {headerActions}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}