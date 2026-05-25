/**
 * @file CardGrid.tsx
 * @description Renders a responsive grid of icon + title + text cards using Frame component.
 * Used via ```cards directive in markdown content.
 *
 * Syntax:
 * ```cards
 * - icon: rocket
 *   title: Speed & Efficiency
 *   text: Execute tasks faster with simple commands.
 * ```
 */

import React from 'react';
import { parseList } from '../directive-parser';
import { ResolvedIcon } from '../icon-resolver';
import { Frame } from '@/components/ui/frame';
import type { Paths } from '@/utils/frame';

interface CardGridProps {
  content: string;
  renderMarkdown?: (md: string) => React.ReactNode;
}

const COLOR_MAP: Record<string, { bg: string, border: string, text: string }> = {
  blue: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
  },
  green: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
  },
  purple: {
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-400',
  },
  orange: {
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
    text: 'text-orange-400',
  },
  cyan: {
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/30',
    text: 'text-cyan-400',
  },
};

// Card frame paths - minimal angular design
const cardFramePaths: Paths = [
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-1-stroke)", fill: "var(--color-frame-1-fill)" },
    path: [
      ["M", "8", "0"],
      ["L", "100% - 8", "0"],
      ["L", "100%", "8"],
      ["L", "100%", "100% - 8"],
      ["L", "100% - 8", "100%"],
      ["L", "8", "100%"],
      ["L", "0", "100% - 8"],
      ["L", "0", "8"],
      ["L", "8", "0"]
    ]
  }
];

export const CardGrid = React.memo(function CardGrid({ content, renderMarkdown }: CardGridProps) {
  const items = parseList(content);

  if (items.length === 0) return null;

  // Determine grid columns based on item count
  const gridCols =
    items.length === 1 ? 'grid-cols-1'
      : items.length === 2 ? 'grid-cols-2'
        : items.length === 3 ? 'grid-cols-3'
          : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div className={`grid ${gridCols} gap-4 my-5`}>
      {items.map((item, i) => {
        const colorName = item.color || 'cyan';
        const color = COLOR_MAP[colorName] || COLOR_MAP.cyan;

        return (
          <div
            key={i}
            className={`relative flex flex-col items-center text-center p-5 rounded-lg
              [--color-frame-1-stroke:${colorName === 'blue' ? 'rgba(59,130,246,0.3)' :
                colorName === 'green' ? 'rgba(16,185,129,0.3)' :
                  colorName === 'purple' ? 'rgba(168,85,247,0.3)' :
                    colorName === 'orange' ? 'rgba(249,115,22,0.3)' :
                      'rgba(6,182,212,0.3)'
              }]
              [--color-frame-1-fill:${colorName === 'blue' ? 'rgba(59,130,246,0.05)' :
                colorName === 'green' ? 'rgba(16,185,129,0.05)' :
                  colorName === 'purple' ? 'rgba(168,85,247,0.05)' :
                    colorName === 'orange' ? 'rgba(249,115,22,0.05)' :
                      'rgba(6,182,212,0.05)'
              }]
              hover:shadow-[0_0_12px_rgba(6,182,212,0.08)]
              transition-shadow duration-300`}
          >
            <Frame
              className="w-full h-full drop-shadow-sm"
              paths={cardFramePaths}
            />

            <div className="relative z-10 flex flex-col items-center">
              {/* Icon circle */}
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3.5
                ${color.bg} border ${color.border}
                transition-all duration-300`}
              >
                <ResolvedIcon
                  name={item.icon || 'star'}
                  className={`w-5 h-5 transition-colors ${color.text}`}
                />
              </div>

              {/* Title */}
              {item.title && (
                <div className="font-dm-sans text-[16px] font-semibold text-cyan-50 mb-1.5 leading-snug">
                  {item.title}
                </div>
              )}

              {/* Description */}
              {item.text && (
                <div className="font-dm-sans text-[16px] text-cyan-300/50 leading-relaxed [&>p:last-child]:mb-0 [&>p]:mb-2">
                  {renderMarkdown ? renderMarkdown(item.text) : item.text}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});
