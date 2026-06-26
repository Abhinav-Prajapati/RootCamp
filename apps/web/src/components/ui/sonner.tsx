"use client"

import { CircleCheckIcon, InfoIcon, Loader2Icon,OctagonXIcon, TriangleAlertIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "group toast !bg-black/60 !backdrop-blur-md !text-foreground !border !border-white/10 !shadow-xl !rounded-xl font-sans",
          description: "text-muted-foreground font-medium",
          title: "font-semibold text-[15px]",
          actionButton:
            "bg-primary text-primary-foreground font-semibold rounded-md",
          cancelButton:
            "bg-muted text-muted-foreground font-semibold rounded-md",
          error: 
            "!bg-red-950/50 !text-red-400 !border-red-500/30",
          success: 
            "!bg-emerald-950/50 !text-emerald-400 !border-emerald-500/30",
          warning: 
            "!bg-amber-950/50 !text-amber-400 !border-amber-500/30",
          info: 
            "!bg-blue-950/50 !text-blue-400 !border-blue-500/30",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
