import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2 } from 'lucide-react';

interface RadialProgressProps {
  /** Progress value from 0 to 100 */
  value: number;
  /** Diameter of the radial ring in pixels */
  size?: number;
  /** Thickness of the progress stroke */
  strokeWidth?: number;
  /** CSS class for the container */
  className?: string;
}

/**
 * A circular SVG progress indicator with smooth animated transitions.
 * Uses stroke-dasharray/offset for the arc and CSS transitions for animation.
 */
export function RadialProgress({
  value,
  size = 32,
  strokeWidth = 1,
  className,
}: RadialProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const center = size / 2;

  const isComplete = clamped >= 100;

  if (isComplete) {
    return (
      <div
        className={cn('relative shrink-0 flex items-center justify-center', className)}
        style={{ width: size, height: size }}
      >
        <CheckCircle2 
          className="text-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.5)]" 
          style={{ width: size, height: size }} 
        />
      </div>
    );
  }

  return (
    <div
      className={cn('relative shrink-0', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-cyan-900/30"
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            'transition-all duration-500 ease-out',
            isComplete
              ? 'text-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.5)]'
              : 'text-cyan-400'
          )}
          stroke="currentColor"
        />
      </svg>
      {/* Center percentage text */}
      <span
        className={cn(
          'absolute inset-0 flex items-center justify-center font-orbitron font-bold leading-none text-cyan-300/80'
        )}
        style={{ fontSize: size * 0.26 }}
      >
        {Math.round(clamped)}
      </span>
    </div>
  );
}
