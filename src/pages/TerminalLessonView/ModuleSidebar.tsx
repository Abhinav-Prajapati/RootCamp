import React from 'react';
import { CheckCircle2, CircleDashed, Lock, Sun, Moon, LayoutGrid } from 'lucide-react';

import { type Topic, type Task } from '@/lib/types';

type SidebarTask = Task & { status?: 'pending' | 'passed' | 'failed' };
type SidebarTopic = Omit<Topic, 'tasks'> & { tasks?: SidebarTask[] };

interface ModuleSidebarProps {
  moduleTitle: string;
  topics: SidebarTopic[];
  activeTopicIndex: number;
  onSelectTopic: (index: number) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  user: { email?: string; user_metadata?: { full_name?: string; name?: string } } | null;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  moduleTitle,
  topics,
  activeTopicIndex,
  onSelectTopic,
  theme,
  onToggleTheme,
  user,
}) => {
  const isDark = theme === 'dark';

  const colors = {
    bg: isDark ? '#111111' : '#f8f8f8',
    border: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
    text: isDark ? '#e8e8e8' : '#111111',
    textMuted: isDark ? '#555555' : '#aaaaaa',
    accent: '#22d3a0',
    activeBg: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    hoverBg: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
    logoText: isDark ? '#ffffff' : '#111111',
    sectionLabel: isDark ? '#3d3d3d' : '#cccccc',
  };

  const displayName = user?.user_metadata?.full_name
    || user?.user_metadata?.name
    || user?.email?.split('@')[0]
    || 'Guest';

  // Avatar initials
  const initials = displayName.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div
      className="w-56 lg:w-60 flex flex-col h-full shrink-0"
      style={{
        background: colors.bg,
        borderRight: `1px solid ${colors.border}`,
      }}
    >
      {/* ── Logo / Brand ── */}
      <div
        className="h-11 flex items-center px-4 shrink-0"
        style={{ borderBottom: `1px solid ${colors.border}` }}
      >
        <span
          className="text-base font-bold tracking-tight flex items-center gap-2 font-mono"
          style={{ color: colors.logoText }}
        >
          <LayoutGrid className="w-4 h-4 opacity-70" />
          RootCamp
        </span>
      </div>

      {/* ── Module section label ── */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <p
          className="text-xs font-mono uppercase tracking-widest"
          style={{ color: colors.sectionLabel }}
        >
          {moduleTitle}
        </p>
      </div>

      {/* ── Topic list ── */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 flex flex-col gap-0.5">
        {topics.map((topic, index) => {
          const isActive = index === activeTopicIndex;
          const tasks = topic.tasks || [];
          const totalTasks = tasks.length;
          const passedTasks = tasks.filter(t => t.status === 'passed').length;
          const allPassed = totalTasks > 0 && passedTasks === totalTasks;

          const prevTopic = index > 0 ? topics[index - 1] : null;
          const prevTasks = prevTopic?.tasks || [];
          const prevAllPassed = prevTasks.length > 0 && prevTasks.every(t => t.status === 'passed');
          const isLocked = index > 0 && !prevAllPassed;

          return (
            <button
              key={topic.id}
              disabled={isLocked}
              onClick={() => onSelectTopic(index)}
              className="flex items-center gap-2.5 w-full text-left px-3 py-2.5 rounded-md transition-all duration-150"
              style={{
                background: isActive ? colors.activeBg : 'transparent',
                color: isLocked
                  ? colors.textMuted
                  : isActive
                    ? colors.text
                    : isDark ? '#999999' : '#555555',
                cursor: isLocked ? 'not-allowed' : 'pointer',
                borderLeft: isActive ? `2px solid ${colors.accent}` : '2px solid transparent',
              }}
              onMouseEnter={e => {
                if (!isActive && !isLocked) {
                  (e.currentTarget as HTMLButtonElement).style.background = colors.hoverBg;
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                }
              }}
            >
              {/* status icon */}
              <span className="shrink-0">
                {allPassed ? (
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: colors.accent }} />
                ) : isLocked ? (
                  <Lock className="w-3.5 h-3.5" style={{ color: colors.textMuted }} />
                ) : (
                  <CircleDashed
                    className="w-3.5 h-3.5"
                    style={{ color: isActive ? colors.accent : colors.textMuted }}
                  />
                )}
              </span>

              <div className="flex flex-col overflow-hidden flex-1 min-w-0">
                <span
                  className="text-sm font-medium truncate leading-tight font-mono"
                  style={{
                    textDecoration: allPassed && !isActive ? 'line-through' : 'none',
                    opacity: allPassed && !isActive ? 0.5 : 1,
                  }}
                >
                  {topic.title}
                </span>
                {totalTasks > 1 && (
                  <span
                    className="text-xs font-mono mt-0.5"
                    style={{
                      color: allPassed ? colors.accent : passedTasks > 0 ? '#60a5fa' : colors.textMuted,
                      opacity: 0.7,
                    }}
                  >
                    {passedTasks}/{totalTasks} tasks
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Bottom: user info + theme toggle ── */}
      <div
        className="shrink-0 px-3 py-3 flex items-center gap-2"
        style={{ borderTop: `1px solid ${colors.border}` }}
      >
        {/* Avatar */}
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 font-mono"
          style={{
            background: isDark ? '#1e3a2f' : '#d1fae5',
            color: colors.accent,
          }}
        >
          {initials}
        </div>

        {/* Name + XP */}
        <div className="flex flex-col min-w-0 flex-1">
          <span
            className="text-xs font-mono truncate leading-tight"
            style={{ color: colors.text }}
          >
            {displayName}
          </span>
          <span
            className="text-[11px] font-mono"
            style={{ color: colors.textMuted }}
          >
            {/* XP placeholder — wire up if you have XP data */}
            RootCamp
          </span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="w-7 h-7 rounded-md flex items-center justify-center transition-all hover:opacity-80 shrink-0"
          style={{
            background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
            color: colors.textMuted,
          }}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark
            ? <Sun className="w-3.5 h-3.5" />
            : <Moon className="w-3.5 h-3.5" />
          }
        </button>
      </div>
    </div>
  );
};