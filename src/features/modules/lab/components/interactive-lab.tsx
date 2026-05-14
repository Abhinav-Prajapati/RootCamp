/**
 * @file interactive-lab.tsx
 * @description Pure view layer for the interactive lab page.
 * All logic is delegated to hooks: useLabModuleData, useLabTheme,
 * useEmulatorManager, and useLabNavigation.
 */

import { Navigate, Link } from 'react-router-dom';
import { ModuleSidebar } from './module-sidebar';
import { TerminalPanel } from './terminal-panel';
import { Play, ChevronRight, Loader2, RotateCcw, CheckCircle2 } from 'lucide-react';
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem,
  BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { useTaskLifecycle } from '../hooks/useTaskLifecycle';
import { useEmulatorManager } from '../hooks/useEmulatorManager';
import { useLabModuleData } from '../hooks/useLabModuleData';
import { useLabDerivedTheme, useLabUIStore } from '../store/lab-ui-store';
import { useThemeStore } from '@/store/theme-store';
import { useMemo } from 'react';

interface InteractiveLabProps {
  slug: string;
}

export const InteractiveLab = ({ slug }: InteractiveLabProps) => {
  const globalTheme = useThemeStore(s => s.theme);
  const setGlobalTheme = useThemeStore(s => s.setTheme);
  const toggleTheme = () => setGlobalTheme(globalTheme === 'dark' ? 'light' : 'dark');
  
  const { isDark, colors } = useLabDerivedTheme(globalTheme);
  
  const manager = useEmulatorManager();
  const { user, moduleData, loading, error, updateTaskStatus } = useLabModuleData(slug);
  
  const activeTopicIndex = useLabUIStore(s => s.activeTopicIndex);
  const setActiveTopicIndex = useLabUIStore(s => s.setActiveTopicIndex);

  const activeTopic = moduleData?.topics[activeTopicIndex] ?? null;

  const activeTask = useMemo(() => {
    if (!activeTopic?.tasks?.length) return undefined;
    return activeTopic.tasks.find(t => t.status !== 'passed') || activeTopic.tasks[activeTopic.tasks.length - 1];
  }, [activeTopic]);

  const { runTest, runSetup } = useTaskLifecycle(manager, activeTask, updateTaskStatus);

  const handleReattempt = () => {
    if (!activeTask) return;
    updateTaskStatus(activeTask.id, 'pending');
    runSetup(activeTask);
  };

  const goToNextTopic = () => setActiveTopicIndex(i => i + 1);

  const tasks = activeTopic?.tasks || [];
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = tasks.length > 0 && passedCount === tasks.length;
  const isPassed = activeTask?.status === 'passed';
  const isFailed = activeTask?.status === 'failed';
  const hasNextTopic = activeTopicIndex < (moduleData?.topics?.length || 0) - 1;
  const activeTaskIndex = tasks.findIndex(t => t.id === activeTask?.id);

  if (error) return <Navigate to="/modules" replace />;

  if (loading || !moduleData || !activeTopic) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-sm" style={{ background: colors.bg, color: isDark ? '#6ee7b7' : '#16a34a' }}>
        <Loader2 className="w-6 h-6 animate-spin mb-3 opacity-60" />
        <p className="opacity-60">Loading Mission Files…</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden select-none" style={{ background: colors.bg, color: colors.text }}>
      <div className="w-1/2 flex h-full overflow-hidden" style={{ borderRight: `1px solid ${colors.border}` }}>
        {/* ── Sidebar ── */}
        <ModuleSidebar
          moduleTitle={moduleData.title}
          topics={moduleData.topics}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
          theme={globalTheme}
          onToggleTheme={toggleTheme}
          user={user}
        />

        {/* ── Content pane ── */}
        <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: colors.contentBg }}>
          <div className="h-11 shrink-0 flex items-center px-5" style={{ borderBottom: `1px solid ${colors.border}` }}>
            <Breadcrumb>
              <BreadcrumbList className="text-sm flex-nowrap" style={{ color: colors.textMuted }}>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/modules" className="transition-colors hover:opacity-100 opacity-50" style={{ color: colors.text }}>Modules</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator style={{ color: colors.textMuted }} />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <span className="opacity-50 truncate max-w-35 inline-block" style={{ color: colors.text }}>{moduleData.title}</span>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator style={{ color: colors.textMuted }} />
                <BreadcrumbItem>
                  <BreadcrumbPage className="truncate max-w-40" style={{ color: colors.text }}>{activeTopic.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-8 py-8 scrollbar-thin" style={{ scrollbarColor: `${colors.border} transparent` }}>
            {/* Topic header */}
            <div className="mb-7">
              <p className="text-xs uppercase tracking-widest mb-2" style={{ color: colors.accent }}>Topic {activeTopicIndex + 1}</p>
              <h1 className="text-3xl font-bold tracking-tight leading-tight" style={{ color: colors.text }}>{activeTopic.title}</h1>
            </div>

            {/* Lesson content */}
            <div className="text-base leading-relaxed mb-8" style={{ color: isDark ? '#b0b0b0' : '#444444' }}>
              <MarkdownRenderer content={activeTopic.content ?? ''} />
            </div>

            {/* Divider */}
            <div style={{ height: '1px', background: colors.border, marginBottom: '24px' }} />

            {/* Task progress dots */}
            {tasks.length > 1 && (
              <div className="flex items-center gap-2 mb-5">
                {tasks.map((t, i) => (
                  <div key={t.id} className="flex items-center gap-1.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all border"
                      style={{
                        background: t.status === 'passed' ? 'rgba(34,211,160,0.15)' : t.id === activeTask?.id ? 'rgba(59,130,246,0.15)' : isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)',
                        borderColor: t.status === 'passed' ? 'rgba(34,211,160,0.5)' : t.id === activeTask?.id ? 'rgba(59,130,246,0.5)' : colors.border,
                        color: t.status === 'passed' ? colors.accent : t.id === activeTask?.id ? colors.accentBlue : colors.textMuted
                      }}
                    >
                      {t.status === 'passed' ? '✓' : i + 1}
                    </div>
                    {i < tasks.length - 1 && (
                      <div style={{ width: '24px', height: '1px', background: t.status === 'passed' ? 'rgba(34,211,160,0.35)' : colors.border }} />
                    )}
                  </div>
                ))}
                <span className="text-xs ml-2" style={{ color: colors.textMuted }}>{passedCount}/{tasks.length}</span>
              </div>
            )}

            {/* Completed tasks */}
            {tasks.filter(t => t.status === 'passed' && t.id !== activeTask?.id).map(t => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-2.5 rounded-lg mb-2" style={{ background: 'rgba(34,211,160,0.05)', border: '1px solid rgba(34,211,160,0.15)' }}>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: colors.accent }} />
                <span className="text-base line-through" style={{ color: isDark ? '#5a8a7a' : '#888' }}>{t.title}</span>
              </div>
            ))}

            {/* Active task card */}
            {activeTask && (
              <div
                className="rounded-xl p-5 mt-2"
                style={{
                  background: isPassed ? 'rgba(34,211,160,0.07)' : isFailed ? 'rgba(239,68,68,0.07)' : colors.cardBg,
                  border: `1px solid ${isPassed ? 'rgba(34,211,160,0.2)' : isFailed ? 'rgba(239,68,68,0.2)' : colors.cardBorder}`
                }}
              >
                <h3 className="text-base font-semibold mb-3" style={{ color: colors.text }}>
                  {allTasksPassed ? 'All Tasks Completed!' : `Mission Objective${tasks.length > 1 ? ` (${activeTaskIndex + 1}/${tasks.length})` : ''}`}
                </h3>
                <div className="text-base leading-relaxed mb-4" style={{ color: isDark ? '#b0b0b0' : '#444444' }}>
                  <MarkdownRenderer content={activeTask.description ?? ''} />
                </div>
                <div className="flex items-center gap-3 mt-5 pt-4" style={{ borderTop: `1px solid ${colors.border}` }}>
                  {isPassed ? (
                    <div className="flex items-center gap-3 w-full">
                      <span className="text-sm font-bold" style={{ color: colors.accent }}>✓ Completed</span>
                      <button onClick={handleReattempt} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md transition-all hover:opacity-80" style={{ border: `1px solid rgba(34,211,160,0.25)`, color: isDark ? '#5ab89a' : '#16a34a', background: 'transparent' }}>
                        <RotateCcw className="w-3 h-3" /> Re-attempt
                      </button>
                      {allTasksPassed && hasNextTopic && (
                        <button onClick={goToNextTopic} className="ml-auto flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-md font-medium transition-all hover:opacity-90" style={{ background: colors.accentBlue, color: '#fff' }}>
                          Next Topic <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <button onClick={() => runTest(activeTask)} className="flex items-center gap-2 text-sm px-4 py-2 rounded-md font-medium transition-all hover:opacity-90" style={{ background: colors.accentBlue, color: '#fff' }}>
                      <Play className="w-3.5 h-3.5" /> Check Solution
                    </button>
                  )}
                </div>
                {isFailed && !isPassed && (
                  <p className="text-sm mt-3 pt-2" style={{ color: '#f87171', borderTop: `1px solid rgba(239,68,68,0.15)` }}>
                    Tests failed. Check your terminal output and try again.
                  </p>
                )}
              </div>
            )}

            {/* bottom padding */}
            <div className="h-12" />
          </div>
        </div>
      </div>

      {/* ══════════════ TERMINAL ══════════════ */}
      <TerminalPanel
        manager={manager}
        theme={globalTheme}
        colors={{ termBg: colors.termBg, contentBg: colors.contentBg, border: colors.border, text: colors.text, textMuted: colors.textMuted, accent: colors.accent }}
      />
    </div>
  );
};