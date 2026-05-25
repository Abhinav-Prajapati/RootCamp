/**
 * @file ConceptRow.tsx
 * @description Renders a compact horizontal row of concept cards using Frame component.
 * Used via ```concepts directive in markdown content.
 *
 * Syntax:
 * ```concepts
 * - icon: file
 *   title: Everything is a File
 *   text: In Linux, devices and data are represented as files.
 * ```
 */

import React from 'react';
import { parseList } from '../directive-parser';
import { ResolvedIcon } from '../icon-resolver';
import { Frame } from '@/components/ui/frame';
import type { Paths } from '@/utils/frame';

interface ConceptRowProps {
  content: string;
  renderMarkdown?: (md: string) => React.ReactNode;
}

const COLOR_MAP: Record<string, { text: string }> = {
  blue: { text: 'text-blue-400' },
  green: { text: 'text-emerald-400' },
  purple: { text: 'text-purple-400' },
  orange: { text: 'text-orange-400' },
  cyan: { text: 'text-cyan-400' },
};

// Concept card frame paths - minimal angular design
const conceptFramePaths: Paths = [
  {
    show: true,
    style: { strokeWidth: "1", stroke: "var(--color-frame-1-stroke)", fill: "var(--color-frame-1-fill)" },
    path: [
      ["M", "6", "0"],
      ["L", "100% - 6", "0"],
      ["L", "100%", "6"],
      ["L", "100%", "100% - 6"],
      ["L", "100% - 6", "100%"],
      ["L", "6", "100%"],
      ["L", "0", "100% - 6"],
      ["L", "0", "6"],
      ["L", "6", "0"]
    ]
  }
];

export const ConceptRow = React.memo(function ConceptRow({ content, renderMarkdown }: ConceptRowProps) {
  const items = parseList(content);

  if (items.length === 0) return null;

  const gridCols =
    items.length === 1 ? 'grid-cols-1'
      : items.length === 2 ? 'grid-cols-2'
        : 'grid-cols-3';

  return (
    <div className={`grid ${gridCols} gap-4 my-5`}>
      {items.map((item, i) => {
        const colorName = item.color || 'cyan';
        const color = COLOR_MAP[colorName] || COLOR_MAP.cyan;

        const colorStroke =
          colorName === 'blue' ? 'rgba(59,130,246,0.3)' :
            colorName === 'green' ? 'rgba(16,185,129,0.3)' :
              colorName === 'purple' ? 'rgba(168,85,247,0.3)' :
                colorName === 'orange' ? 'rgba(249,115,22,0.3)' :
                  'rgba(6,182,212,0.3)';

        const colorFill =
          colorName === 'blue' ? 'rgba(59,130,246,0.05)' :
            colorName === 'green' ? 'rgba(16,185,129,0.05)' :
              colorName === 'purple' ? 'rgba(168,85,247,0.05)' :
                colorName === 'orange' ? 'rgba(249,115,22,0.05)' :
                  'rgba(6,182,212,0.05)';

        return (
          <div
            key={i}
            className={`relative flex items-start gap-3 p-4 rounded-lg
              [--color-frame-1-stroke:${colorStroke}]
              [--color-frame-1-fill:${colorFill}]
              hover:shadow-[0_0_12px_rgba(6,182,212,0.08)]
              transition-shadow duration-300`}
          >
            <Frame
              className="w-full h-full drop-shadow-sm"
              paths={conceptFramePaths}
            />

            {/* Icon */}
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0
              border border-cyan-800/30 bg-cyan-950/20
              transition-colors relative z-10`}
            >
              <ResolvedIcon
                name={item.icon || 'info'}
                className={`w-4 h-4 ${color.text}`}
              />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0 relative z-10">
              {item.title && (
                <div className="font-dm-sans font-semibold text-base text-cyan-50 mb-0.5 leading-snug">
                  {item.title}
                </div>
              )}
              {item.text && (
                <div className="font-dm-sans text-[16px] text-cyan-300/45 leading-relaxed [&>p:last-child]:mb-0 [&>p]:mb-2">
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
