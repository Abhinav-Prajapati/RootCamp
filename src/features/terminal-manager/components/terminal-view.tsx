import { useEffect, useImperativeHandle } from 'react';
import { Activity, Play, Square } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { V86Terminal } from '@/components/terminal/V86Terminal';
import { useEmulator } from '@/providers/emulator-context';
import { type Stats } from '@/lib/emulator-manager';
import { TerminalFrame } from '@/features/modules/lab/components/lab-frame';

interface TerminalViewProps {
  port: 0 | 1;
  title: string;
  subtitle: string;
  onStatsUpdate?: (stats: Stats) => void;
}

export interface TerminalViewHandle {
  start: () => void;
  stop: () => void;
}

export const TerminalView = ({ port, title, subtitle, onStatsUpdate, ref }: TerminalViewProps & { ref?: React.Ref<TerminalViewHandle> }) => {
    const { isRunning, stats, start, stop } = useEmulator();

    useImperativeHandle(ref, () => ({
      start,
      stop,
    }));

    useEffect(() => {
      if (stats) onStatsUpdate?.(stats);
    }, [stats, onStatsUpdate]);

    const isConnected = isRunning && Number(stats?.speed) > 0;
    const isConnecting = isRunning && !isConnected;

    return (
      <TerminalFrame className="flex-1 min-w-0">
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="h-14 flex items-center justify-between px-5 shrink-0 z-10 relative">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-sm font-semibold text-primary tracking-wide">
                  {title}
                </div>
                <div className="text-[11px] text-muted-foreground font-mono">{subtitle}</div>
              </div>

              <div className="flex items-center gap-2">
                {!isRunning ? (
                  <Button
                    onClick={start}
                    variant="default"
                    shape="simple"
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Connect
                  </Button>
                ) : (
                  <Button
                    onClick={stop}
                    variant="secondary"
                    shape="simple"
                  >
                    <Square className="w-3.5 h-3.5 mr-1.5" /> Disconnect
                  </Button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {isRunning && (
                <div className="flex items-center gap-1.5 text-xs font-mono text-primary bg-background/80 px-2.5 py-1 rounded-md border border-primary/30">
                  <Activity className="w-3.5 h-3.5 text-primary" />
                  <span>{stats?.speed || '0.0'} mIPS</span>
                </div>
              )}

              {isRunning && (
                <div className={`flex items-center gap-2 text-[11px] font-medium px-3 py-1 rounded-full border ${isConnected
                  ? 'text-primary bg-primary/10 border-primary/30'
                  : 'text-amber-500 bg-amber-500/10 border-amber-500/30'
                  }`}>
                  <span className="relative flex h-2 w-2">
                    {isConnecting && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-primary' : 'bg-amber-500'}`} />
                  </span>
                  {isConnected ? 'CONNECTED' : 'CONNECTING...'}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-hidden p-3 relative z-10">
            <V86Terminal
              port={port}
              className="w-full h-full"
            />
          </div>
        </div>
      </TerminalFrame>
    );
  };

TerminalView.displayName = 'TerminalView';
