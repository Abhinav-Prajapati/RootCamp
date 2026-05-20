/**
 * @file ConceptRow.tsx
 * @description Renders a compact horizontal row of concept cards.
 * Used via ```concepts directive in markdown content.
 *
 * Syntax:
 * ```concepts
 * - icon: file
 *   title: Everything is a File
 *   text: In Linux, devices and data are represented as files.
 * ```
 */

import { parseList } from '../directive-parser';
import { ResolvedIcon } from '../icon-resolver';

interface ConceptRowProps {
  content: string;
}

const COLOR_MAP: Record<string, { bg: string, text: string }> = {
  blue: { bg: 'bg-blue-500/10 border-blue-700/20 group-hover:bg-blue-500/15', text: 'text-blue-400' },
  green: { bg: 'bg-emerald-500/10 border-emerald-700/20 group-hover:bg-emerald-500/15', text: 'text-emerald-400' },
  purple: { bg: 'bg-purple-500/10 border-purple-700/20 group-hover:bg-purple-500/15', text: 'text-purple-400' },
  orange: { bg: 'bg-orange-500/10 border-orange-700/20 group-hover:bg-orange-500/15', text: 'text-orange-400' },
  cyan: { bg: 'bg-cyan-500/10 border-cyan-700/20 group-hover:bg-cyan-500/15', text: 'text-cyan-400' },
};

export function ConceptRow({ content }: ConceptRowProps) {
  const items = parseList(content);

  if (items.length === 0) return null;

  const gridCols =
    items.length === 1 ? 'grid-cols-1'
    : items.length === 2 ? 'grid-cols-2'
    : 'grid-cols-3';

  return (
    <div className={`grid ${gridCols} gap-3 my-5`}>
      {items.map((item, i) => {
        const colorName = item.color || 'cyan';
        const color = COLOR_MAP[colorName] || COLOR_MAP.cyan;

        return (
          <div
            key={i}
            className="group flex items-start gap-3 p-4 rounded-lg
              bg-cyan-950/20 border border-cyan-800/15
              hover:border-cyan-700/25 hover:bg-cyan-950/30
              transition-all duration-300"
          >
            {/* Icon */}
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0
              border transition-colors ${color.bg}`}
            >
              <ResolvedIcon
                name={item.icon || 'info'}
                className={`w-4 h-4 ${color.text}`}
              />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              {item.title && (
                <h5 className="text-[12px] font-exo font-semibold text-cyan-50 mb-0.5 leading-snug">
                  {item.title}
                </h5>
              )}
              {item.text && (
                <p className="text-[11px] text-cyan-300/45 leading-relaxed font-exo">
                  {item.text}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
