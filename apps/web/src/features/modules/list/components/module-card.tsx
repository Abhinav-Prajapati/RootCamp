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
        // flex col on root so the inner content wrapper can use flex-1 + h-full correctly
        "group relative cursor-pointer overflow-hidden flex flex-col min-h-[150px] rounded-md",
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



      {/* Background Image Illustration using CSS Mask */}
      {imageUrl && (
        <div
          className="absolute right-3 inset-y-0 my-auto h-[80%] w-[35%] pointer-events-none opacity-[0.28] transition-opacity duration-300 group-hover:opacity-40"
          style={{
            backgroundColor: color,
            WebkitMaskImage: `url(${imageUrl})`,
            WebkitMaskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            WebkitMaskPosition: "center right",
            maskImage: `url(${imageUrl})`,
            maskSize: "contain",
            maskRepeat: "no-repeat",
            maskPosition: "center right",
          }}
        />
      )}

      {/* Card content — flex-1 so justify-between has height to work with */}
      <div className="relative flex flex-1 flex-col justify-between px-5 py-5 z-10">

        {/* Top: type label + title + creator */}
        <div>
          <span
            className="font-mono text-[10px] font-bold tracking-widest uppercase mb-1 block"
            style={{ color }}
          >
            {type}
          </span>
          <h3 className="text-sm font-semibold tracking-[-0.01em] text-foreground group-hover:text-foreground/90 transition-colors duration-300 leading-snug">
            {title}
          </h3>
          <span className="text-[11px] text-muted-foreground font-normal mt-1 block">
            By {creatorName || "RootCamp"}
          </span>
        </div>



        {/* Footer: progress + actions */}
        <div className="flex items-center gap-3 pt-3">
          {!hideProgress && (
            <>
              <div className="h-[3px] flex-1 max-w-[50%] bg-muted/40 overflow-hidden">
                <div
                  className="h-full transition-all duration-700 ease-out"
                  style={{ width: `${progress}%`, backgroundColor: color }}
                />
              </div>
              <span className="font-mono text-[10px] font-bold tabular-nums shrink-0 flex items-center gap-1" style={{ color }}>
                {isCompleted ? <><Check className="size-3" />Done</> : `${progress}%`}
              </span>
            </>
          )}
          {(footerActions || headerActions) && (
            <div className="flex items-center gap-2 ml-auto shrink-0">
              {footerActions}
              {headerActions}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}