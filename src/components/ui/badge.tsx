import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Frame } from "@/components/ui/frame"
import { cn } from "@/lib/utils"
import { twMerge } from "tailwind-merge"

const badgeVariants = cva(
  "relative group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden px-4 py-1.5 text-[11px] font-mono tracking-[0.2em] uppercase whitespace-nowrap transition-all z-10",
  {
    variants: {
      variant: {
        default: "text-primary drop-shadow-[0_0_8px_rgba(var(--color-primary),0.8)]",
        secondary: "text-accent drop-shadow-[0_0_8px_rgba(var(--color-accent),0.8)]",
        destructive: "text-destructive",
        outline: "text-primary/60 hover:text-primary transition-colors duration-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
  VariantProps<typeof badgeVariants> { }

function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {/* Background Cosmic Frame */}
      <div
        className={twMerge([
          "absolute inset-0 z-[-1] pointer-events-none transition-all duration-300",
          variant === "default" && "[--color-frame-1-stroke:var(--color-primary)] [--color-frame-1-fill:var(--color-primary)]/10",
          variant === "secondary" && "[--color-frame-1-stroke:var(--color-accent)] [--color-frame-1-fill:var(--color-accent)]/10",
          variant === "destructive" && "[--color-frame-1-stroke:var(--color-destructive)] [--color-frame-1-fill:var(--color-destructive)]/10",
          variant === "outline" && "[--color-frame-1-stroke:var(--color-primary)]/40 [--color-frame-1-fill:transparent] group-hover/badge:[--color-frame-1-stroke:var(--color-primary)] group-hover/badge:[--color-frame-1-fill:var(--color-primary)]/10",
        ])}
      >
        <Frame
          className="w-full h-full"
          paths={JSON.parse(`[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","8","0"],["L","100% - 8","0"],["L","100%","8"],["L","100%","100% - 8"],["L","100% - 8","100%"],["L","8","100%"],["L","0","100% - 8"],["L","0","8"],["L","8","0"]]}]`)}
        />
      </div>
      {children}
    </span>
  )
}

export { Badge, badgeVariants }