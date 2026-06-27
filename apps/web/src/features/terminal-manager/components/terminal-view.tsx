import { Activity, Play, Square } from 'lucide-react';
import { useImperativeHandle, useRef } from 'react';

import { V86Terminal, type V86TerminalHandle } from '@/features/terminal/components/V86Terminal';
import { Button } from "@/components/ui/button";
import { TerminalFrame } from '@/features/modules/lab/components/lab-frame';
import { useEmulatorStore } from '@/features/emulator/store';
import { useTerminalController } from '@/features/terminal/hooks/use-terminal-controller';

interface TerminalViewProps {
  port: 0 | 1;
  title: string;
  subtitle: string;
}

export interface TerminalViewHandle {
  start: () => Promise<void>;
  stop: () => void;
}

export const TerminalView = ({ port, title, subtitle, ref }: TerminalViewProps & { ref?: React.Ref<TerminalViewHandle> }) => {
    const { isRunning, stats, start, stop } = useEmulatorStore();
    const terminalRef = useRef<V86TerminalHandle>(null);
    const { write, syncGuestTerminalSize } = useTerminalController(port, terminalRef);

    useImperativeHandle(ref, () => ({
      start,
      stop,
    }));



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
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Connect
                  </Button>
                ) : (
                  <Button
                    onClick={stop}
                    variant="secondary"
                  >
                    <Square className="w-3.5 h-3.5 mr-1.5" /> Disconnect
                  </Button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {isRunning && import.meta.env.DEV && (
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
              ref={terminalRef}
              onInput={write}
              onResize={syncGuestTerminalSize}
              className="w-full h-full"
            />
          </div>
        </div>
      </TerminalFrame>
    );
  };

TerminalView.displayName = 'TerminalView';
