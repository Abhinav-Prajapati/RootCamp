import React from 'react';
import { twMerge } from 'tailwind-merge';
import { Frame } from '@/components/ui/frame';
import { type Paths } from '@/utils/frame';

interface PanelProps {
  children: React.ReactNode;
  className?: string;
}

const sidebarPaths: Paths = [
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-1-stroke)", fill: "var(--color-frame-1-fill)" },
    path: [
      ["M", "10", "0"],
      ["L", "100% - 20", "0"],
      ["L", "100%", "20"],
      ["L", "100%", "100% - 10"],
      ["L", "100% - 10", "100%"],
      ["L", "20", "100%"],
      ["L", "0", "100% - 20"],
      ["L", "0", "10"],
      ["L", "10", "0"]
    ]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-2-stroke)", fill: "var(--color-frame-2-fill)" },
    path: [
      ["M", "4", "14"],
      ["L", "14", "4"],
      ["L", "20", "4"],
      ["L", "8", "16"],
      ["L", "4", "16"],
      ["L", "4", "14"]
    ]
  }
];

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

const contentPaths: Paths = [
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-1-stroke)", fill: "var(--color-frame-1-fill)" },
    path: [
      ["M", "16", "47"], ["L", "35", "30"], ["L", "50% - 16", "30"], ["L", "50% + 3", "12"],
      ["L", "100% - 79", "12"], ["L", "100% - 85", "33"], ["L", "100% - 59", "12"], ["L", "100% - 37", "12"],
      ["L", "100% - 16", "31"], ["L", "100% - 16", "100% - 34"], ["L", "100% - 34", "100% - 16"],
      ["L", "50% + 53", "100% - 16"], ["L", "50% + 35", "100% - 34"], ["L", "50% - 25", "100% - 34"],
      ["L", "50% - 43", "100% - 16"], ["L", "34", "100% - 16"], ["L", "16", "100% - 34"], ["L", "16", "47"]
    ]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-2-stroke)", fill: "var(--color-frame-2-fill)" },
    path: [["M", "50% - 49", "15"], ["L", "50% - 40", "15"], ["L", "50% - 35", "20"], ["L", "50% - 44", "20"], ["L", "50% - 49", "15"]]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-3-stroke)", fill: "var(--color-frame-3-fill)" },
    path: [["M", "50% - 34", "15"], ["L", "50% - 25", "15"], ["L", "50% - 20", "20"], ["L", "50% - 29", "20"], ["L", "50% - 34", "15"]]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-4-stroke)", fill: "var(--color-frame-4-fill)" },
    path: [["M", "50% - 19", "15"], ["L", "50% - 10", "15"], ["L", "50% - 5", "20"], ["L", "50% - 14", "20"], ["L", "50% - 19", "15"]]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-5-stroke)", fill: "var(--color-frame-5-fill)" },
    path: [
      ["M", "8", "42"], ["L", "32", "21"], ["L", "50% - 74", "23"], ["L", "50% - 54", "7"], ["L", "50% - 5", "6"],
      ["L", "50% + 1", "4"], ["L", "100% - 81", "0"], ["L", "100% - 84", "40"], ["L", "100% - 58", "0"],
      ["L", "100% - 36", "3"], ["L", "100% - 8", "27"], ["L", "100% - 8", "100% - 31"], ["L", "100% - 31", "100% - 8"],
      ["L", "50% + 62", "100% - 8"], ["L", "50% + 44", "100% - 26"], ["L", "50% - 34", "100% - 26"],
      ["L", "50% - 52", "100% - 8"], ["L", "31", "100% - 8"], ["L", "8", "100% - 31"], ["L", "8", "42"]
    ]
  },
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.15)" },
    path: [["M", "50% - 15", "100% - 28"], ["L", "50% - 6", "100% - 28"], ["L", "50% - 1", "100% - 23"], ["L", "50% - 10", "100% - 23"], ["L", "50% - 15", "100% - 28"]]
  },
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.15)" },
    path: [["M", "50%", "100% - 28"], ["L", "50% + 9", "100% - 28"], ["L", "50% + 14", "100% - 23"], ["L", "50% + 5", "100% - 23"], ["L", "50%", "100% - 28"]]
  },
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.15)" },
    path: [["M", "50% + 15", "100% - 28"], ["L", "50% + 24", "100% - 28"], ["L", "50% + 29", "100% - 23"], ["L", "50% + 20", "100% - 23"], ["L", "50% + 15", "100% - 28"]]
  }
];

export function ContentFrame({ children, className }: PanelProps) {
  return (
    <div
      className={twMerge([
        "relative flex flex-col p-4",
        "[--color-frame-1-stroke:var(--color-primary)]/50",
        "[--color-frame-1-fill:var(--color-primary)]/10",
        "[--color-frame-2-stroke:var(--color-accent)]",
        "[--color-frame-2-fill:var(--color-accent)]/20",
        "[--color-frame-3-stroke:var(--color-accent)]",
        "[--color-frame-3-fill:var(--color-accent)]/20",
        "[--color-frame-4-stroke:var(--color-accent)]",
        "[--color-frame-4-fill:var(--color-accent)]/20",
        "[--color-frame-5-stroke:var(--color-primary)]/23",
        "[--color-frame-5-fill:transparent]",
        className
      ])}
    >
      <div className="absolute inset-0 pointer-events-none z-0">
        <Frame
          className="drop-shadow-2xl drop-shadow-primary/50 w-full h-full"
          paths={contentPaths}
        />
      </div>
      <div className="relative z-10 flex-1 h-full w-full flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}

const terminalPaths: Paths = [
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-1-stroke)", fill: "var(--color-frame-1-fill)" },
    path: [
      ["M", "37", "12"], ["L", "0% + 59", "12"], ["L", "0% + 85", "0% + 33"], ["L", "79", "0% + 12"],
      ["L", "50% - 3", "12"], ["L", "50% + 16", "30"], ["L", "100% - 35", "30"], ["L", "100% - 16", "47"],
      ["L", "100% - 16", "100% - 34"], ["L", "100% - 34", "100% - 16"], ["L", "50% + 53", "100% - 16"],
      ["L", "50% + 35", "100% - 34"], ["L", "50% - 25", "100% - 34"], ["L", "50% - 43", "100% - 16"],
      ["L", "34", "100% - 16"], ["L", "16", "100% - 34"], ["L", "16", "31"], ["L", "37", "12"]
    ]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-2-stroke)", fill: "var(--color-frame-2-fill)" },
    path: [["M", "50% + 10", "15"], ["L", "50% + 19", "15"], ["L", "50% + 24", "0% + 20"], ["L", "50% + 16", "0% + 20"], ["L", "50% + 10", "15"]]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-3-stroke)", fill: "var(--color-frame-3-fill)" },
    path: [["M", "50% + 25", "15"], ["L", "50% + 34", "15"], ["L", "50% + 40", "0% + 21"], ["L", "50% + 31", "0% + 21"], ["L", "50% + 25", "15"]]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-4-stroke)", fill: "var(--color-frame-4-fill)" },
    path: [["M", "50% + 40", "15"], ["L", "50% + 52", "15"], ["L", "50% + 61", "0% + 23"], ["L", "50% + 49", "0% + 23"], ["L", "50% + 40", "15"]]
  },
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-5-stroke)", fill: "var(--color-frame-5-fill)" },
    path: [
      ["M", "36", "3"], ["L", "0% + 58", "0"], ["L", "0% + 84", "0% + 40"], ["L", "81", "0% + 0"],
      ["L", "50% - 1", "4"], ["L", "50% + 5", "6"], ["L", "50% + 54", "7"], ["L", "50% + 74", "23"],
      ["L", "100% - 32", "21"], ["L", "100% - 8", "42"], ["L", "100% - 8", "100% - 31"], ["L", "100% - 31", "100% - 8"],
      ["L", "50% + 62", "100% - 8"], ["L", "50% + 44", "100% - 26"], ["L", "50% - 34", "100% - 26"],
      ["L", "50% - 52", "100% - 8"], ["L", "31", "100% - 8"], ["L", "8", "100% - 31"], ["L", "8", "27"], ["L", "36", "3"]
    ]
  },
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.15)" },
    path: [["M", "50% - 15", "100% - 28"], ["L", "50% - 6", "100% - 28"], ["L", "50% - 1", "100% - 23"], ["L", "50% - 10", "100% - 23"], ["L", "50% - 15", "100% - 28"]]
  },
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.15)" },
    path: [["M", "50%", "100% - 28"], ["L", "50% + 9", "100% - 28"], ["L", "50% + 14", "100% - 23"], ["L", "50% + 5", "100% - 23"], ["L", "50%", "100% - 28"]]
  },
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.15)" },
    path: [["M", "50% + 15", "100% - 28"], ["L", "50% + 24", "100% - 28"], ["L", "50% + 29", "100% - 23"], ["L", "50% + 20", "100% - 23"], ["L", "50% + 15", "100% - 28"]]
  }
];

export function TerminalFrame({ children, className }: PanelProps) {
  return (
    <div
      className={twMerge([
        "relative flex flex-col p-4",
        "[--color-frame-1-stroke:var(--color-primary)]/50",
        "[--color-frame-1-fill:var(--color-primary)]/10",
        "[--color-frame-2-stroke:var(--color-accent)]",
        "[--color-frame-2-fill:var(--color-accent)]/20",
        "[--color-frame-3-stroke:var(--color-accent)]",
        "[--color-frame-3-fill:var(--color-accent)]/20",
        "[--color-frame-4-stroke:var(--color-accent)]",
        "[--color-frame-4-fill:var(--color-accent)]/20",
        "[--color-frame-5-stroke:var(--color-primary)]/23",
        "[--color-frame-5-fill:transparent]",
        className
      ])}
    >
      <div className="absolute inset-0 pointer-events-none z-0">
        <Frame
          className="drop-shadow-2xl drop-shadow-primary/50 w-full h-full"
          paths={terminalPaths}
        />
      </div>
      <div className="relative z-10 flex-1 h-full w-full flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  );
}
