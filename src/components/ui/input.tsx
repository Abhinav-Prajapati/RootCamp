import { Frame } from "@/components/ui/frame";
import { twMerge } from "tailwind-merge";

function Input({
  className,
  children,
  variant = "lifted",
  type,
  ...props
}: React.ComponentProps<"input"> & {
  variant?: "flat" | "lifted" | "simple";
}) {
  return (
    <div
      className={twMerge([
        "relative",
        "[--color-frame-1-stroke:var(--color-primary)]",
        "[--color-frame-1-fill:var(--color-primary)]/10",
        "[--color-frame-dark-stroke:color-mix(in_srgb,var(--color-primary),black_40%)]",
        className
      ])}
    >
      <div className="absolute inset-0 [&>svg]:drop-shadow-[0_0px_10px_var(--color-primary)]">
        <Frame
          paths={JSON.parse(
            '[' +
              // 1. Base Fill (Top-Left cut, Top-Right square, Bottom-Right cut, Bottom-Left square)
              '{"show":true,"style":{"strokeWidth":"0","stroke":"transparent","fill":"var(--color-frame-1-fill)"},"path":[["M","8","0"],["L","100%","0"],["L","100%","100% - 8"],["L","100% - 8","100%"],["L","0","100%"],["L","0","8"],["L","8","0"]]},' +
              
              // 2. Top and Bottom Edges (Thin, lighter color)
              '{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"transparent"},"path":[["M","8","0"],["L","100%","0"],["M","100% - 8","100%"],["L","0","100%"]]},' +
              
              // 3. Left/Right Edges and Cut Corners (Thicker, darker color)
              '{"show":true,"style":{"strokeWidth":"2.5","stroke":"var(--color-frame-dark-stroke)","fill":"transparent"},"path":[["M","100%","0"],["L","100%","100% - 8"],["L","100% - 8","100%"],["M","0","100%"],["L","0","8"],["L","8","0"]]},' +
              
              // 4. Bottom right diagonal slashes (Thick, darker color to match sides)
              '{"show":true,"style":{"strokeWidth":"2.5","stroke":"var(--color-frame-dark-stroke)","fill":"transparent"},"path":[["M","100% - 34","100% - 8"],["L","100% - 29","100% - 14"],["M","100% - 26","100% - 8"],["L","100% - 21","100% - 14"],["M","100% - 18","100% - 8"],["L","100% - 13","100% - 14"]]}' +
            ']'
          )}
        />
      </div>
      
      <input
        type={type}
        className="w-full bg-transparent outline-none px-8 py-2 relative placeholder:text-foreground/70"
        {...props}
      />
      {children}
    </div>
  )
}

export { Input };