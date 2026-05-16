/**
 * @file TerminalPanel.tsx
 * @description Pure view layer for the terminal panel.
 * All logic is delegated to useTerminalPanel hook.
 */

import { useRef, useCallback } from 'react';
import { V86Terminal, type V86TerminalHandle } from '@/components/terminal/V86Terminal';
import { LinuxEmulatorManager } from '@/lib/emulator-manager';
import { Play, Square, Activity } from 'lucide-react';
import { useLabUIStore } from '../store/lab-ui-store';
import { Button } from '@/components/ui/button';
import { Frame } from '@/components/ui/frame';
import { twMerge } from 'tailwind-merge';

interface TerminalPanelProps {
  manager: LinuxEmulatorManager | null;
  theme: 'dark' | 'light';
  colors: {
    termBg: string;
    contentBg: string;
    border: string;
    text: string;
    textMuted: string;
    accent: string;
  };
}

export function TerminalPanel({ manager, theme, colors }: TerminalPanelProps) {
  const terminalRef = useRef<V86TerminalHandle>(null);

  const isRunning = useLabUIStore(s => s.isRunning);
  const termStats = useLabUIStore(s => s.termStats);
  const setIsRunning = useLabUIStore(s => s.setIsRunning);
  const setTermStats = useLabUIStore(s => s.setTermStats);

  const handleTermStats = useCallback((stats: { speed?: string }) => setTermStats(stats), [setTermStats]);
  const handleTermRunning = useCallback((running: boolean) => setIsRunning(running), [setIsRunning]);

  const toggleTerminal = () => {
    if (isRunning) terminalRef.current?.stop();
    else terminalRef.current?.start();
  };

  const connecting = isRunning && (!termStats || !Number(termStats.speed));

  const isDark = theme === 'dark';

  return (
    <div
      className={twMerge([
        "relative flex-1 min-w-0 h-full flex flex-col p-4",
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
      ])}
    >
      <div className="absolute inset-0 pointer-events-none z-0">
        <Frame
          className="drop-shadow-2xl drop-shadow-primary/50 w-full h-full"
          paths={JSON.parse(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","37","12"],["L","0% + 59","12"],["L","0% + 85","0% + 33"],["L","79","0% + 12"],["L","50% - 3","12"],["L","50% + 16","30"],["L","100% - 35","30"],["L","100% - 16","47"],["L","100% - 16","100% - 34"],["L","100% - 34","100% - 16"],["L","50% + 53","100% - 16"],["L","50% + 35","100% - 34"],["L","50% - 25","100% - 34"],["L","50% - 43","100% - 16"],["L","34","100% - 16"],["L","16","100% - 34"],["L","16","31"],["L","37","12"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","50% + 10","15"],["L","50% + 19","15"],["L","50% + 24","0% + 20"],["L","50% + 16","0% + 20"],["L","50% + 10","15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","50% + 25","15"],["L","50% + 34","15"],["L","50% + 40","0% + 21"],["L","50% + 31","0% + 21"],["L","50% + 25","15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-4-stroke)","fill":"var(--color-frame-4-fill)"},"path":[["M","50% + 40","15"],["L","50% + 52","15"],["L","50% + 61","0% + 23"],["L","50% + 49","0% + 23"],["L","50% + 40","15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-5-stroke)","fill":"var(--color-frame-5-fill)"},"path":[["M","36","3"],["L","0% + 58","0"],["L","0% + 84","0% + 40"],["L","81","0% + 0"],["L","50% - 1","4"],["L","50% + 5","6"],["L","50% + 54","7"],["L","50% + 74","23"],["L","100% - 32","21"],["L","100% - 8","42"],["L","100% - 8","100% - 31"],["L","100% - 31","100% - 8"],["L","50% + 62","100% - 8"],["L","50% + 44","100% - 26"],["L","50% - 34","100% - 26"],["L","50% - 52","100% - 8"],["L","31","100% - 8"],["L","8","100% - 31"],["L","8","27"],["L","36","3"]]},{"show":true,"style":{"strokeWidth":"1.5","stroke":"#ef4444","fill":"rgba(239, 68, 68, 0.15)"},"path":[["M","50% - 15","100% - 28"],["L","50% - 6","100% - 28"],["L","50% - 1","100% - 23"],["L","50% - 10","100% - 23"],["L","50% - 15","100% - 28"]]},{"show":true,"style":{"strokeWidth":"1.5","stroke":"#ef4444","fill":"rgba(239, 68, 68, 0.15)"},"path":[["M","50%","100% - 28"],["L","50% + 9","100% - 28"],["L","50% + 14","100% - 23"],["L","50% + 5","100% - 23"],["L","50%","100% - 28"]]},{"show":true,"style":{"strokeWidth":"1.5","stroke":"#ef4444","fill":"rgba(239, 68, 68, 0.15)"},"path":[["M","50% + 15","100% - 28"],["L","50% + 24","100% - 28"],["L","50% + 29","100% - 23"],["L","50% + 20","100% - 23"],["L","50% + 15","100% - 28"]]}]'
          )}
        />
      </div>

      {/* Terminal actual content container */}
      <div className="relative z-10 flex flex-col h-full w-full overflow-hidden" style={{ background: 'transparent' }}>
        {/* Terminal header bar */}
        <div
          className="h-11 shrink-0 flex items-center justify-between px-8 pt-6 pb-2"
          style={{ background: 'transparent' }}
        >
          {/* Left: title + port label */}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ background: !isRunning ? '#f97316' : connecting ? '#eab308' : '#22c55e' }} />
            <span className="text-sm font-semibold" style={{ color: colors.text }}>Linux Terminal</span>
            <span className="text-xs opacity-30" style={{ color: colors.text }}>ttyS0</span>
          </div>

          {/* Right: mIPS + button */}
          <div className="flex items-center gap-3">
            {isRunning && (
              <div
                className="flex items-center gap-1.5 text-xs px-2 py-1 rounded"
                style={{ background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: colors.textMuted, border: `1px solid ${colors.border}` }}
              >
                <Activity className="w-3 h-3" />
                {termStats?.speed ?? '0.0'} mIPS
              </div>
            )}

            <Button
              variant={isRunning ? "destructive" : "success"}
              shape="flat"
              onClick={toggleTerminal}
              className="!px-3 !py-1 text-xs !mb-0 font-medium"
            >
              {isRunning ? (<><Square className="w-3 h-3 mr-1.5" /> Disconnect</>) : (<><Play className="w-3 h-3 mr-1.5" /> Connect</>)}
            </Button>
          </div>
        </div>

        {/* Terminal canvas */}
        <div className="flex-1 overflow-hidden px-4 pb-4 pt-2">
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