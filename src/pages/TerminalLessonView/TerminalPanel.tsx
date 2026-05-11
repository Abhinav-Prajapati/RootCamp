import { useRef, useCallback, useState } from 'react';
import { V86Terminal, type V86TerminalHandle } from '@/components/terminal/V86Terminal';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { Play, Square, Activity } from 'lucide-react';

interface TerminalPanelProps {
  /** The emulator manager instance */
  manager: LinuxEmulatorManager | null;
  /** Theme variant */
  theme: 'dark' | 'light';
  /** Terminal stats update callback */
  onStats?: (stats: { speed?: string }) => void;
  /** Terminal running state change callback */
  onRunningChange?: (running: boolean) => void;
  /** Color scheme object */
  colors: {
    termBg: string;
    contentBg: string;
    border: string;
    text: string;
    textMuted: string;
    accent: string;
  };
}

export function TerminalPanel({
  manager,
  theme,
  onStats,
  onRunningChange,
  colors,
}: TerminalPanelProps) {
  const terminalRef = useRef<V86TerminalHandle>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [termStats, setTermStats] = useState<{ speed?: string } | null>(null);

  const isDark = theme === 'dark';

  const handleTermStats = useCallback(
    (stats: { speed?: string }) => {
      setTermStats(stats);
      onStats?.(stats);
    },
    [onStats]
  );

  const handleTermRunning = useCallback(
    (running: boolean) => {
      setIsRunning(running);
      if (!running) setTermStats(null);
      onRunningChange?.(running);
    },
    [onRunningChange]
  );

  const toggleTerminal = () => {
    if (isRunning) terminalRef.current?.stop();
    else terminalRef.current?.start();
  };

  const connected = isRunning && Number(termStats?.speed) > 0;
  const connecting = isRunning && !connected;

  return (
    <div
      className="w-1/2 flex flex-col h-full overflow-hidden"
      style={{ background: colors.termBg }}
    >
      {/* Terminal header bar */}
      <div
        className="h-11 shrink-0 flex items-center justify-between px-4"
        style={{
          borderBottom: `1px solid ${colors.border}`,
          background: colors.contentBg,
        }}
      >
        {/* Left: title + port label */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color: colors.text }}>
            Linux Terminal
          </span>
          <span className="text-xs opacity-30" style={{ color: colors.text }}>
            ttyS0
          </span>
        </div>

        {/* Right: mIPS + status pill + button */}
        <div className="flex items-center gap-3">
          {/* mIPS badge */}
          {isRunning && (
            <div
              className="flex items-center gap-1.5 text-xs px-2 py-1 rounded"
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
          {isRunning && (
            <div
              className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full"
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
          )}

          {/* Connect/Disconnect button */}
          <button
            onClick={toggleTerminal}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded transition-all hover:opacity-90"
            style={{
              background: isRunning
                ? isDark
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(0,0,0,0.06)'
                : colors.accent,
              color: isRunning ? colors.textMuted : '#000',
              border: `1px solid ${isRunning ? colors.border : 'transparent'}`,
            }}
          >
            {isRunning ? (
              <>
                <Square className="w-3 h-3" /> Disconnect
              </>
            ) : (
              <>
                <Play className="w-3 h-3" /> Connect
              </>
            )}
          </button>
        </div>
      </div>

      {/* Terminal canvas */}
      <div className="flex-1 overflow-hidden p-2">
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
  );
}
