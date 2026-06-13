/**
 * Main content area layout for the lab view. Renders markdown on the left,
 * an optional terminal on the right, and topic navigation at the bottom.
 */
import React from 'react';
import { ChevronLeft, ChevronRight, Power, Activity, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEmulator } from '@/providers/emulator-context';

interface ContentAreaProps {
  children: React.ReactNode;
  terminalSlot?: React.ReactNode;
  hasTasks: boolean;
  activeTopicIndex: number;
  totalTopics: number;
  onNavigateTopic: (index: number) => void;
  onTerminalConnect?: () => void;
  onTerminalClear?: () => void;
  onTerminalReset?: () => void;
}

export function ContentArea({
  children,
  terminalSlot,
  hasTasks,
  activeTopicIndex,
  totalTopics,
  onNavigateTopic,
  onTerminalConnect,
}: ContentAreaProps) {
  const { isRunning, isStarting, downloadProgress, stats: termStats } = useEmulator();
  const hasPrev = activeTopicIndex > 0;
  const hasNext = activeTopicIndex < totalTopics - 1;
  const showTerminal = hasTasks;

  const showProgress = downloadProgress && downloadProgress.phase !== 'done';
  const progressLabel = downloadProgress?.phase === 'decompressing'
    ? 'Decompressing state…'
    : `Downloading state… ${downloadProgress?.percent ?? 0}%`;

  return (
    <div className={`min-w-0 ${showTerminal ? 'flex-1' : 'w-[60%] mx-auto'} bg-card/50 backdrop-blur-xl border border-border/40 rounded-xl overflow-hidden shadow-lg flex flex-col`}>
      <div className="flex flex-col h-full w-full relative z-10 font-sans">
        <div className="flex-1 flex overflow-hidden">
          <div className={`flex flex-col min-w-0 overflow-hidden ${showTerminal ? 'w-1/2' : 'flex-1'}`}>
            <div className="flex-1 overflow-y-auto lab-scrollbar p-6">{children}</div>
          </div>
          {showTerminal && (
            <div className="w-1/2 border-l border-border/40 bg-black/80 flex flex-col min-w-0 relative">
              <div className="h-10 border-b border-border/40 flex items-center justify-between px-4 bg-zinc-950/80 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  </div>
                  <span className="text-xs font-mono text-muted-foreground tracking-wider">terminal — ttyS0</span>
                </div>
                <div className="flex items-center gap-3">
                  {isRunning && termStats?.speed && (
                    <div className="text-xs font-mono text-muted-foreground flex items-center gap-1.5 bg-muted/30 px-2 py-0.5 rounded border border-border/20">
                      <Activity className="w-3 h-3" />
                      {termStats.speed} mIPS
                    </div>
                  )}
                  <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-muted-foreground/40'}`} />
                </div>
              </div>
              {showProgress && (
                <div className="shrink-0 px-4 py-2 bg-muted/20 border-b border-border/30">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono text-muted-foreground tracking-wide">{progressLabel}</span>
                    {downloadProgress?.phase === 'decompressing' && (
                      <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin" />
                    )}
                  </div>
                  <div className="w-full h-1.5 bg-muted/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-foreground/80 rounded-full transition-all duration-200 ease-out"
                      style={{
                        width: downloadProgress?.phase === 'decompressing'
                          ? '100%'
                          : `${downloadProgress?.percent ?? 0}%`,
                      }}
                    />
                  </div>
                </div>
              )}
              <div className="flex-1 relative overflow-hidden p-2">{terminalSlot}</div>
            </div>
          )}
        </div>
        <div className="h-14 border-t border-border/40 bg-card/30 flex items-center justify-between px-6 shrink-0 relative z-20">
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => hasPrev && onNavigateTopic(activeTopicIndex - 1)} disabled={!hasPrev} className={!hasPrev ? 'opacity-50 cursor-not-allowed' : ''}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous Topic
            </Button>
            <Button variant="default" size="sm" onClick={() => hasNext && onNavigateTopic(activeTopicIndex + 1)} disabled={!hasNext} className={!hasNext ? 'opacity-50 cursor-not-allowed' : ''}>
              Next Topic <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-muted-foreground">{activeTopicIndex + 1} / {totalTopics}</span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalTopics }, (_, i) => (
                <button aria-label={`Navigate to topic ${i + 1}`} type="button" key={i} onClick={() => onNavigateTopic(i)} className={`rounded-full transition-all duration-200 cursor-pointer ${i === activeTopicIndex ? 'w-2 h-2 bg-foreground' : 'w-1.5 h-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'}`} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showTerminal && (
              <Button variant={isRunning ? 'destructive' : 'default'} size="sm" onClick={onTerminalConnect} disabled={isStarting}>
                {isStarting ? (
                  <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Starting...</>
                ) : (
                  <><Power className="w-3.5 h-3.5 mr-1.5" /> {isRunning ? 'Disconnect' : 'Connect'}</>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}