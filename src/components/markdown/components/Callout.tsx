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

import { parseMeta } from '../directive-parser';
import { ResolvedIcon } from '../icon-resolver';

interface CalloutProps {
  content: string;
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
    titleColor: 'text-cyan-300',
    textColor: 'text-cyan-100/70',
    defaultIcon: 'lightbulb',
    glow: 'shadow-[inset_0_0_30px_rgba(6,182,212,0.03)]',
  },
  info: {
    border: 'border-l-blue-400/60',
    bg: 'bg-blue-950/15',
    iconColor: 'text-blue-400',
    titleColor: 'text-blue-300',
    textColor: 'text-blue-100/70',
    defaultIcon: 'info',
    glow: 'shadow-[inset_0_0_30px_rgba(59,130,246,0.03)]',
  },
  warning: {
    border: 'border-l-amber-400/60',
    bg: 'bg-amber-950/15',
    iconColor: 'text-amber-400',
    titleColor: 'text-amber-300',
    textColor: 'text-amber-100/70',
    defaultIcon: 'warning',
    glow: 'shadow-[inset_0_0_30px_rgba(245,158,11,0.03)]',
  },
  danger: {
    border: 'border-l-rose-400/60',
    bg: 'bg-rose-950/15',
    iconColor: 'text-rose-400',
    titleColor: 'text-rose-300',
    textColor: 'text-rose-100/70',
    defaultIcon: 'warning',
    glow: 'shadow-[inset_0_0_30px_rgba(244,63,94,0.03)]',
  },
  success: {
    border: 'border-l-emerald-400/60',
    bg: 'bg-emerald-950/15',
    iconColor: 'text-emerald-400',
    titleColor: 'text-emerald-300',
    textColor: 'text-emerald-100/70',
    defaultIcon: 'check',
    glow: 'shadow-[inset_0_0_30px_rgba(52,211,153,0.03)]',
  },
  'key-takeaway': {
    border: 'border-l-amber-400/50',
    bg: 'bg-gradient-to-r from-amber-950/20 to-cyan-950/10',
    iconColor: 'text-amber-400',
    titleColor: 'text-amber-300',
    textColor: 'text-cyan-100/70',
    defaultIcon: 'star',
    glow: 'shadow-[inset_0_0_30px_rgba(245,158,11,0.04)]',
  },
};

export function Callout({ content }: CalloutProps) {
  const meta = parseMeta(content);

  const type = meta.type || 'tip';
  const style = CALLOUT_STYLES[type] || CALLOUT_STYLES.tip;
  const iconName = meta.icon || style.defaultIcon;
  const title = meta.title;
  const body = meta.body || '';

  return (
    <div
      className={`my-5 rounded-lg border-l-4 px-5 py-4 ${style.border} ${style.bg} ${style.glow}
        border border-l-4 border-white/[0.03]`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`shrink-0 mt-0.5 ${style.iconColor}`}>
          <ResolvedIcon name={iconName} className="w-4.5 h-4.5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <p className={`font-dm-sans text-[16px] font-semibold mb-1 ${style.titleColor}`}>
              {title}
            </p>
          )}
          <p className={`font-dm-sans text-[16px] leading-relaxed ${style.textColor}`}>
            {body}
          </p>
        </div>
      </div>
    </div>
  );
}
