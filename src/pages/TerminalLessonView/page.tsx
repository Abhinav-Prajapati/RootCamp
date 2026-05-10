import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { V86Terminal, type V86TerminalHandle } from '@/components/terminal/V86Terminal';
import { useTaskManager } from './hooks/useTaskManager';
import { ModuleSidebar } from './ModuleSidebar';

import { useAuth } from '@/hooks/useAuth';
import type { ModuleData, Task, Topic } from '@/lib/types';
import { Play, Square, ChevronRight, Loader2, RotateCcw, CheckCircle2, Activity } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from '@/components/markdown/MarkdownRenderer';
import { fetchModuleBySlug, fetchUserProgress, saveUserProgress } from '@/lib/api';

type UITask = Task & { status: 'pending' | 'passed' | 'failed' };
type UITopic = Omit<Topic, 'tasks'> & { tasks: UITask[] };
type UIModuleData = Omit<ModuleData, 'topics'> & { topics: UITopic[] };

/* ─── theme helpers ─────────────────────────────────────────── */
function getInitialTheme(): 'dark' | 'light' {
  try {
    const stored = localStorage.getItem('lab-theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {}
  return 'dark';
}

export default function InteractiveLabPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  const terminalRef = useRef<V86TerminalHandle>(null);
  const [isRunning, setIsRunning]   = useState(false);
  const [termStats, setTermStats]   = useState<{ speed?: string } | null>(null);

  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [moduleData, setModuleData] = useState<UIModuleData | null>(null);
  const [activeTopicIndex, setActiveTopicIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permanentlyPassed, setPermanentlyPassed] = useState<Set<string>>(new Set());
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);

  // Stable callbacks for the terminal — must be declared here (Rules of Hooks)
  const handleTermStats = useCallback((s: { speed?: string }) => setTermStats(s), []);
  const handleTermRunning = useCallback((r: boolean) => {
    setIsRunning(r);
    if (!r) setTermStats(null);
  }, []);

  /* apply theme class to <html> so CSS vars cascade */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try { localStorage.setItem('lab-theme', theme); } catch {}
  }, [theme]);

  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);
    return () => managerInstance.terminate();
  }, []);

  useEffect(() => {
    const loadModuleData = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const { modData, topicsData } = await fetchModuleBySlug(slug);
        let userProgress: Record<string, 'passed' | 'failed'> = {};
        if (user) {
          userProgress = await fetchUserProgress(user.id);
          const passedSet = new Set<string>();
          Object.entries(userProgress).forEach(([taskId, status]) => {
            if (status === 'passed') passedSet.add(taskId);
          });
          setPermanentlyPassed(passedSet);
        }
        const assembledModule: UIModuleData = {
          ...modData,
          topics: (topicsData || []).map((topic: any) => ({
            ...topic,
            tasks: (topic.tasks || [])
              .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0))
              .map((task: any) => ({ ...task, status: userProgress[task.id] || 'pending' }))
          }))
        };
        setModuleData(assembledModule);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadModuleData();
  }, [slug, user?.id]);

  const activeTopic = moduleData?.topics[activeTopicIndex];

  const activeTask = useMemo(() => {
    if (!activeTopic?.tasks?.length) return undefined;
    return activeTopic.tasks.find(t => t.status !== 'passed') || activeTopic.tasks[activeTopic.tasks.length - 1];
  }, [activeTopic]);

  const updateTaskStatus = async (taskId: string, status: 'pending' | 'passed' | 'failed') => {
    setModuleData(prev => {
      if (!prev) return prev;
      const newTopics = [...prev.topics];
      const topicIndex = newTopics.findIndex(t => t.tasks.some(tsk => tsk.id === taskId));
      if (topicIndex === -1) return prev;
      const taskIndex = newTopics[topicIndex].tasks.findIndex(t => t.id === taskId);
      const currentTask = newTopics[topicIndex].tasks[taskIndex];
      if (currentTask.status !== 'passed' && status === 'passed') {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
      const newTasks = [...newTopics[topicIndex].tasks];
      newTasks[taskIndex] = { ...currentTask, status };
      newTopics[topicIndex] = { ...newTopics[topicIndex], tasks: newTasks };
      return { ...prev, topics: newTopics };
    });
    if (user && status !== 'pending' && !permanentlyPassed.has(taskId)) {
      try {
        await saveUserProgress(user.id, taskId, status);
        if (status === 'passed') {
          setPermanentlyPassed(prev => new Set(prev).add(taskId));
        }
      } catch (err) {
        console.error('Failed to save progress:', err);
      }
    }
  };

  const { runTest, runSetup } = useTaskManager(manager, activeTask, updateTaskStatus);

  const handleReattempt = () => {
    if (!activeTask) return;
    updateTaskStatus(activeTask.id, 'pending');
    runSetup(activeTask);
  };

  if (error) return <Navigate to="/modules" replace />;

  if (loading || !moduleData || !activeTopic) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center font-mono text-sm"
        style={{ background: theme === 'dark' ? '#0d0d0d' : '#f5f5f5', color: theme === 'dark' ? '#6ee7b7' : '#16a34a' }}
      >
        <Loader2 className="w-6 h-6 animate-spin mb-3 opacity-60" />
        <p className="opacity-60">Loading Mission Files…</p>
      </div>
    );
  }

  const tasks = activeTopic.tasks || [];
  const passedCount = tasks.filter(t => t.status === 'passed').length;
  const allTasksPassed = passedCount === tasks.length;
  const isPassed = activeTask?.status === 'passed';
  const isFailed = activeTask?.status === 'failed';
  const hasNextTopic = activeTopicIndex < (moduleData.topics?.length || 0) - 1;
  const activeTaskIndex = tasks.findIndex(t => t.id === activeTask?.id);

  /* ── CSS variable shortcuts based on theme ── */
  const isDark = theme === 'dark';
  const colors = {
    bg: isDark ? '#0d0d0d' : '#ffffff',
    sidebarBg: isDark ? '#111111' : '#f8f8f8',
    contentBg: isDark ? '#141414' : '#fafafa',
    termBg: isDark ? '#0a0a0a' : '#1a1a1a',
    border: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
    text: isDark ? '#e8e8e8' : '#111111',
    textMuted: isDark ? '#6b6b6b' : '#888888',
    accent: '#22d3a0',   /* teal — matches screenshot active item */
    accentBlue: '#3b82f6',
    cardBg: isDark ? '#1a1a1a' : '#f0f0f0',
    cardBorder: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)',
  };

  return (
    <div
      className="flex h-screen w-full overflow-hidden font-mono select-none"
      style={{ background: colors.bg, color: colors.text }}
    >
      {/* ══════════════ LEFT HALF ══════════════ */}
      <div
        className="w-1/2 flex h-full overflow-hidden"
        style={{ borderRight: `1px solid ${colors.border}` }}
      >
        {/* ── Sidebar ── */}
        <ModuleSidebar
          moduleTitle={moduleData.title}
          topics={moduleData.topics as any}
          activeTopicIndex={activeTopicIndex}
          onSelectTopic={setActiveTopicIndex}
          theme={theme}
          onToggleTheme={toggleTheme}
          user={user}
        />

        {/* ── Content pane ── */}
        <div
          className="flex-1 flex flex-col h-full overflow-hidden"
          style={{ background: colors.contentBg }}
        >
          {/* Content top bar — shadcn Breadcrumb */}
          <div
            className="h-11 shrink-0 flex items-center px-5"
            style={{ borderBottom: `1px solid ${colors.border}` }}
          >
            <Breadcrumb>
              <BreadcrumbList
                className="font-mono text-sm flex-nowrap"
                style={{ color: colors.textMuted }}
              >
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      to="/modules"
                      className="transition-colors hover:opacity-100 opacity-50"
                      style={{ color: colors.text }}
                    >
                      Modules
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>

                <BreadcrumbSeparator style={{ color: colors.textMuted }} />

                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <span
                      className="opacity-50 truncate max-w-[140px] inline-block"
                      style={{ color: colors.text }}
                    >
                      {moduleData.title}
                    </span>
                  </BreadcrumbLink>
                </BreadcrumbItem>

                <BreadcrumbSeparator style={{ color: colors.textMuted }} />

                <BreadcrumbItem>
                  <BreadcrumbPage
                    className="truncate max-w-[160px] font-mono"
                    style={{ color: colors.text }}
                  >
                    {activeTopic.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Scrollable content */}
          <div
            className="flex-1 overflow-y-auto px-8 py-8 scrollbar-thin"
            style={{ scrollbarColor: `${colors.border} transparent` }}
          >
            {/* Topic header */}
            <div className="mb-7">
              <p
                className="text-xs font-mono uppercase tracking-widest mb-2"
                style={{ color: colors.accent }}
              >
                Topic {activeTopicIndex + 1}
              </p>
              <h1
                className="text-3xl font-bold tracking-tight leading-tight"
                style={{ color: colors.text }}
              >
                {activeTopic.title}
              </h1>
            </div>

            {/* Lesson content */}
            <div
              className="text-base leading-relaxed mb-8"
              style={{ color: isDark ? '#b0b0b0' : '#444444' }}
            >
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
                        background: t.status === 'passed'
                          ? 'rgba(34,211,160,0.15)'
                          : t.id === activeTask?.id
                            ? 'rgba(59,130,246,0.15)'
                            : isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)',
                        borderColor: t.status === 'passed'
                          ? 'rgba(34,211,160,0.5)'
                          : t.id === activeTask?.id
                            ? 'rgba(59,130,246,0.5)'
                            : colors.border,
                        color: t.status === 'passed'
                          ? colors.accent
                          : t.id === activeTask?.id
                            ? colors.accentBlue
                            : colors.textMuted
                      }}
                    >
                      {t.status === 'passed' ? '✓' : i + 1}
                    </div>
                    {i < tasks.length - 1 && (
                      <div
                        style={{
                          width: '24px',
                          height: '1px',
                          background: t.status === 'passed' ? 'rgba(34,211,160,0.35)' : colors.border
                        }}
                      />
                    )}
                  </div>
                ))}
                <span
                  className="text-xs font-mono ml-2"
                  style={{ color: colors.textMuted }}
                >
                  {passedCount}/{tasks.length}
                </span>
              </div>
            )}

            {/* Completed tasks */}
            {tasks.filter(t => t.status === 'passed' && t.id !== activeTask?.id).map(t => (
              <div
                key={t.id}
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg mb-2"
                style={{
                  background: 'rgba(34,211,160,0.05)',
                  border: '1px solid rgba(34,211,160,0.15)'
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: colors.accent }} />
                <span className="text-base line-through" style={{ color: isDark ? '#5a8a7a' : '#888' }}>
                  {t.title}
                </span>
              </div>
            ))}

            {/* Active task card */}
            {activeTask && (
              <div
                className="rounded-xl p-5 mt-2"
                style={{
                  background: isPassed
                    ? 'rgba(34,211,160,0.07)'
                    : isFailed
                      ? 'rgba(239,68,68,0.07)'
                      : colors.cardBg,
                  border: `1px solid ${
                    isPassed
                      ? 'rgba(34,211,160,0.2)'
                      : isFailed
                        ? 'rgba(239,68,68,0.2)'
                        : colors.cardBorder
                  }`
                }}
              >
                <h3
                  className="text-base font-semibold mb-3"
                  style={{ color: colors.text }}
                >
                  {allTasksPassed
                    ? 'All Tasks Completed!'
                    : `Mission Objective${tasks.length > 1 ? ` (${activeTaskIndex + 1}/${tasks.length})` : ''}`}
                </h3>

                <div
                  className="text-base leading-relaxed mb-4"
                  style={{ color: isDark ? '#b0b0b0' : '#444444' }}
                >
                  <MarkdownRenderer content={activeTask.description ?? ''} />
                </div>

                <div className="flex items-center gap-3 mt-5 pt-4" style={{ borderTop: `1px solid ${colors.border}` }}>
                  {isPassed ? (
                    <div className="flex items-center gap-3 w-full">
                      <span
                        className="text-sm font-bold font-mono"
                        style={{ color: colors.accent }}
                      >
                        ✓ Completed
                      </span>
                      <button
                        onClick={handleReattempt}
                        className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md transition-all hover:opacity-80"
                        style={{
                          border: `1px solid rgba(34,211,160,0.25)`,
                          color: isDark ? '#5ab89a' : '#16a34a',
                          background: 'transparent'
                        }}
                      >
                        <RotateCcw className="w-3 h-3" /> Re-attempt
                      </button>
                      {allTasksPassed && hasNextTopic && (
                        <button
                          onClick={() => setActiveTopicIndex(i => i + 1)}
                          className="ml-auto flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-md font-medium transition-all hover:opacity-90"
                          style={{
                            background: colors.accentBlue,
                            color: '#fff'
                          }}
                        >
                          Next Topic <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => runTest(activeTask)}
                      className="flex items-center gap-2 text-sm px-4 py-2 rounded-md font-medium transition-all hover:opacity-90"
                      style={{ background: colors.accentBlue, color: '#fff' }}
                    >
                      <Play className="w-3.5 h-3.5" /> Check Solution
                    </button>
                  )}
                </div>

                {isFailed && !isPassed && (
                  <p
                    className="text-sm mt-3 pt-2 font-mono"
                    style={{
                      color: '#f87171',
                      borderTop: `1px solid rgba(239,68,68,0.15)`
                    }}
                  >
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

      {/* ══════════════ RIGHT HALF — TERMINAL ══════════════ */}
      <div
        className="w-1/2 flex flex-col h-full overflow-hidden"
        style={{ background: colors.termBg }}
      >
        {/* Terminal top-bar */}
        <div
          className="h-11 shrink-0 flex items-center justify-between px-4"
          style={{ borderBottom: `1px solid ${colors.border}` }}
        >
          {/* Left: title + port label */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono font-semibold" style={{ color: colors.text }}>
              Mission Terminal
            </span>
            <span className="text-xs font-mono opacity-30" style={{ color: colors.text }}>
              ttyS0
            </span>
          </div>

          {/* Right: mIPS + status pill + button */}
          <div className="flex items-center gap-3">
            {/* mIPS badge — only when running */}
            {isRunning && (
              <div
                className="flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded"
                style={{
                  background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  color: colors.textMuted,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <Activity className="w-3 h-3" />
                {termStats?.speed ?? '0.0'} mIPS
              </div>
            )}

            {/* Connection status pill */}
            {isRunning && (() => {
              const connected = Number(termStats?.speed) > 0;
              const connecting = !connected;
              return (
                <div
                  className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-full"
                  style={{
                    background: connected ? 'rgba(34,211,160,0.08)' : 'rgba(234,179,8,0.08)',
                    color: connected ? colors.accent : '#ca8a04',
                    border: `1px solid ${connected ? 'rgba(34,211,160,0.2)' : 'rgba(234,179,8,0.2)'}`,
                  }}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    {connecting && (
                      <span
                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                        style={{ background: '#ca8a04' }}
                      />
                    )}
                    <span
                      className="relative inline-flex rounded-full h-1.5 w-1.5"
                      style={{ background: connected ? colors.accent : '#ca8a04' }}
                    />
                  </span>
                  {connected ? 'Connected' : 'Connecting...'}
                </div>
              );
            })()}

            {/* Connect / Disconnect button */}
            <button
              onClick={() => {
                if (isRunning) terminalRef.current?.stop();
                else terminalRef.current?.start();
              }}
              className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded transition-all hover:opacity-90"
              style={{
                background: isRunning
                  ? isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
                  : colors.accent,
                color: isRunning ? colors.textMuted : '#000',
                border: `1px solid ${isRunning ? colors.border : 'transparent'}`,
              }}
            >
              {isRunning
                ? <><Square className="w-3 h-3" /> Disconnect</>
                : <><Play  className="w-3 h-3" /> Connect</>
              }
            </button>
          </div>
        </div>

        {/* Raw xterm canvas — fills remaining height */}
        <div className="flex-1 overflow-hidden p-3">
          <V86Terminal
            ref={terminalRef}
            manager={manager}
            port={0}
            onStats={handleTermStats}
            onRunningChange={handleTermRunning}
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}