import { Activity, Play, Square } from 'lucide-react';
import { useImperativeHandle, useRef } from 'react';

import { V86Terminal, type V86TerminalHandle } from '@/features/terminal/components/V86Terminal';
import { Button } from "@/components/ui/button";
import { Terminal } from '@/components/ui/animated-terminal';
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
      <Terminal
        className="flex-1 min-w-0 flex flex-col h-full bg-background/40 backdrop-blur-md border-border/40 shadow-2xl"
        sequence={false}
        asPre={false}
        startOnView={false}
        title={
          <div className="flex flex-col ml-2">
            <span className="text-sm font-semibold text-primary tracking-wide leading-none">{title}</span>
            <span className="text-[10px] text-muted-foreground font-mono mt-1 leading-none">{subtitle}</span>
          </div>
        }
        action={
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 mt-0">
              {!isRunning ? (
                <Button
                  onClick={start}
                  variant="default"
                  size="sm"
                  className="h-8 shadow-md"
                >
                  <Play className="w-3.5 h-3.5 mr-1.5" /> Connect
                </Button>
              ) : (
                <Button
                  onClick={stop}
                  variant="secondary"
                  size="sm"
                  className="h-8 shadow-md"
                >
                  <Square className="w-3.5 h-3.5 mr-1.5" /> Disconnect
                </Button>
              )}
            </div>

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
        }
      >
        <div className="flex-1 overflow-hidden p-3 relative z-10 bg-black/60 pt-3 h-full">
          <V86Terminal
            ref={terminalRef}
            onInput={write}
            onResize={syncGuestTerminalSize}
            className="w-full h-full"
          />
        </div>
      </Terminal>
    );
  };

TerminalView.displayName = 'TerminalView';
