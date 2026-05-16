/**
 * @file lab-frame.tsx
 * @description Thin wrappers around the cosmic UI <Frame> component,
 * each with a distinct SVG path set for the Sidebar, Content, and Terminal panels.
 * Enhanced with subtle glow effects and deep-space backgrounds for the sci-fi aesthetic.
 */

import { twMerge } from 'tailwind-merge';
import { Frame } from '@/components/ui/frame';

// ─── Shared types ────────────────────────────────────────────────────────────

interface PanelProps {
  children: React.ReactNode;
  className?: string;
}

// ─── Sidebar Frame ───────────────────────────────────────────────────────────
// Clean rectangular frame with beveled corner cuts and a subtle cyan glow.

const sidebarPaths = JSON.parse(`[{
  "show":true,
  "style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},
  "path":[
    ["M","12","0"],
    ["L","100% - 12","0"],
    ["L","100%","12"],
    ["L","100%","100% - 12"],
    ["L","100% - 12","100%"],
    ["L","12","100%"],
    ["L","0","100% - 12"],
    ["L","0","12"],
    ["L","12","0"]
  ]
},{
  "show":true,
  "style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},
  "path":[
    ["M","4","14"],
    ["L","14","4"],
    ["L","20","4"],
    ["L","8","16"],
    ["L","4","16"],
    ["L","4","14"]
  ]
}]`);

export function SidebarFrame({ children, className }: PanelProps) {
  return (
    <div
      className={twMerge([
        'relative flex flex-col',
        '[--color-frame-1-stroke:rgba(6,182,212,0.4)]',
        '[--color-frame-1-fill:rgba(2,6,20,0.9)]',
        '[--color-frame-2-stroke:rgba(6,182,212,0.25)]',
        '[--color-frame-2-fill:rgba(6,182,212,0.06)]',
        className,
      ])}
    >
      <div className="absolute inset-0 pointer-events-none z-0">
        <Frame
          className="w-full h-full drop-shadow-[0_0_8px_rgba(6,182,212,0.1)]"
          paths={sidebarPaths}
        />
      </div>
      <div className="relative z-10 h-full w-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

// ─── Content Frame ───────────────────────────────────────────────────────────
// Panel with a notched top-center and three decorative accent rhombi,
// plus a subtle outer glow.

const contentPaths = JSON.parse(`[
  {
    "show":true,
    "style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},
    "path":[
      ["M","20","0"],
      ["L","50% - 30","0"],
      ["L","50% - 20","14"],
      ["L","50% + 20","14"],
      ["L","50% + 30","0"],
      ["L","100% - 14","0"],
      ["L","100%","14"],
      ["L","100%","100% - 14"],
      ["L","100% - 14","100%"],
      ["L","14","100%"],
      ["L","0","100% - 14"],
      ["L","0","20"],
      ["L","20","0"]
    ]
  },
  {
    "show":true,
    "style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},
    "path":[
      ["M","50% - 14","4"],
      ["L","50% - 8","4"],
      ["L","50% - 5","9"],
      ["L","50% - 11","9"],
      ["L","50% - 14","4"]
    ]
  },
  {
    "show":true,
    "style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},
    "path":[
      ["M","50% - 4","4"],
      ["L","50% + 4","4"],
      ["L","50% + 7","9"],
      ["L","50% - 1","9"],
      ["L","50% - 4","4"]
    ]
  },
  {
    "show":true,
    "style":{"strokeWidth":"1","stroke":"var(--color-frame-4-stroke)","fill":"var(--color-frame-4-fill)"},
    "path":[
      ["M","50% + 8","4"],
      ["L","50% + 14","4"],
      ["L","50% + 18","10"],
      ["L","50% + 12","10"],
      ["L","50% + 8","4"]
    ]
  }
]`);

export function ContentFrame({ children, className }: PanelProps) {
  return (
    <div
      className={twMerge([
        'relative flex flex-col',
        '[--color-frame-1-stroke:rgba(6,182,212,0.45)]',
        '[--color-frame-1-fill:rgba(2,6,20,0.85)]',
        '[--color-frame-2-stroke:rgba(239,68,68,0.7)]',
        '[--color-frame-2-fill:rgba(239,68,68,0.25)]',
        '[--color-frame-3-stroke:rgba(239,68,68,0.7)]',
        '[--color-frame-3-fill:rgba(239,68,68,0.25)]',
        '[--color-frame-4-stroke:rgba(239,68,68,0.7)]',
        '[--color-frame-4-fill:rgba(239,68,68,0.25)]',
        className,
      ])}
    >
      <div className="absolute inset-0 pointer-events-none z-0">
        <Frame
          className="w-full h-full drop-shadow-[0_0_12px_rgba(6,182,212,0.12)]"
          paths={contentPaths}
        />
      </div>
      <div className="relative z-10 h-full w-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

// ─── Terminal Frame ──────────────────────────────────────────────────────────
// Rectangular frame with beveled corners and a subtle glow. Darkest fill
// of all three panels to give the terminal that deep-void look.

const terminalPaths = JSON.parse(`[{
  "show":true,
  "style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},
  "path":[
    ["M","10","0"],
    ["L","100% - 10","0"],
    ["L","100%","10"],
    ["L","100%","100% - 10"],
    ["L","100% - 10","100%"],
    ["L","10","100%"],
    ["L","0","100% - 10"],
    ["L","0","10"],
    ["L","10","0"]
  ]
},{
  "show":true,
  "style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},
  "path":[
    ["M","100% - 16","4"],
    ["L","100% - 4","4"],
    ["L","100% - 4","8"],
    ["L","100% - 12","8"],
    ["L","100% - 16","4"]
  ]
}]`);

export function TerminalFrame({ children, className }: PanelProps) {
  return (
    <div
      className={twMerge([
        'relative flex flex-col',
        '[--color-frame-1-stroke:rgba(6,182,212,0.4)]',
        '[--color-frame-1-fill:rgba(1,3,8,0.95)]',
        '[--color-frame-2-stroke:rgba(6,182,212,0.3)]',
        '[--color-frame-2-fill:rgba(6,182,212,0.08)]',
        className,
      ])}
    >
      <div className="absolute inset-0 pointer-events-none z-0">
        <Frame
          className="w-full h-full drop-shadow-[0_0_10px_rgba(6,182,212,0.1)]"
          paths={terminalPaths}
        />
      </div>
      <div className="relative z-10 h-full w-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}
