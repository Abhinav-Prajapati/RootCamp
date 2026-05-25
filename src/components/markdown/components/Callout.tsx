/**
 * @file Callout.tsx
 * @description Renders styled callout/banner blocks with icon + text.
 * Supports types: tip, warning, info, key-takeaway, danger, success.
 * Used via ```callout directive in markdown content.
 *
 * Syntax:
 * ```callout
 * type: tip
 * The terminal is not just for experts — it's for anyone.
 * ```
 *
 * ```callout
 * type: key-takeaway
 * icon: star
 * title: Key Takeaway
 * Don't fear the black screen. Embrace it.
 * ```
 */

import React from 'react';
import { parseMeta } from '../directive-parser';
import { ResolvedIcon } from '../icon-resolver';

interface CalloutProps {
  content: string;
  renderMarkdown?: (md: string) => React.ReactNode;
}

interface CalloutStyle {
  border: string;
  bg: string;
  iconColor: string;
  titleColor: string;
  textColor: string;
  defaultIcon: string;
  glow: string;
}

const CALLOUT_STYLES: Record<string, CalloutStyle> = {
  tip: {
    border: 'border-l-cyan-400/60',
    bg: 'bg-cyan-950/20',
    iconColor: 'text-cyan-400',
    titleColor: 'text-cyan-100',
    textColor: 'text-cyan-200/80',
    defaultIcon: 'lightbulb',
    glow: 'shadow-[inset_0_0_30px_rgba(34,211,238,0.04)]',
  },
  warning: {
    border: 'border-l-yellow-400/60',
    bg: 'bg-yellow-950/20',
    iconColor: 'text-yellow-400',
    titleColor: 'text-yellow-100',
    textColor: 'text-yellow-200/80',
    defaultIcon: 'alert-triangle',
    glow: 'shadow-[inset_0_0_30px_rgba(250,204,21,0.04)]',
  },
  danger: {
    border: 'border-l-rose-400/60',
    bg: 'bg-rose-950/20',
    iconColor: 'text-rose-400',
    titleColor: 'text-rose-100',
    textColor: 'text-rose-200/80',
    defaultIcon: 'alert-circle',
    glow: 'shadow-[inset_0_0_30px_rgba(251,113,133,0.04)]',
  },
  info: {
    border: 'border-l-blue-400/60',
    bg: 'bg-blue-950/20',
    iconColor: 'text-blue-400',
    titleColor: 'text-blue-100',
    textColor: 'text-blue-200/80',
    defaultIcon: 'info',
    glow: 'shadow-[inset_0_0_30px_rgba(96,165,250,0.04)]',
  },
  success: {
    border: 'border-l-emerald-400/60',
    bg: 'bg-emerald-950/20',
    iconColor: 'text-emerald-400',
    titleColor: 'text-emerald-100',
    textColor: 'text-emerald-200/80',
    defaultIcon: 'check-circle',
    glow: 'shadow-[inset_0_0_30px_rgba(52,211,153,0.04)]',
  },
  'key-takeaway': {
    border: 'border-l-amber-400/60',
    bg: 'bg-amber-950/20',
    iconColor: 'text-amber-400',
    titleColor: 'text-amber-100',
    textColor: 'text-amber-200/90',
    defaultIcon: 'star',
    glow: 'shadow-[inset_0_0_30px_rgba(245,158,11,0.04)]',
  },
};

export const Callout = React.memo(function Callout({ content, renderMarkdown }: CalloutProps) {
  const meta = parseMeta(content);

  const type = meta.type || 'tip';
  const style = CALLOUT_STYLES[type] || CALLOUT_STYLES.tip;
  const iconName = meta.icon || style.defaultIcon;
  const title = meta.title;
  const body = meta.body || '';

  return (
    <div
      className={`my-5 border-l-4 px-5 py-4 ${style.border} ${style.bg} ${style.glow}`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`shrink-0 mt-0.5 ${style.iconColor}`}>
          <ResolvedIcon name={iconName} className="w-4.5 h-4.5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <div className={`font-dm-sans text-[16px] font-semibold mb-1 ${style.titleColor}`}>
              {title}
            </div>
          )}
          <div className={`font-dm-sans text-[16px] leading-relaxed [&>p:last-child]:mb-0 [&>p]:mb-2 ${style.textColor}`}>
            {renderMarkdown ? renderMarkdown(body) : body}
          </div>
        </div>
      </div>
    </div>
  );
});
