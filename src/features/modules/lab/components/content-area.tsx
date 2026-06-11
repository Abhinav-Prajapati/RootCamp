/**
 * Main content area layout for the lab view. Renders markdown on the left,
 * an optional terminal on the right, and topic navigation at the bottom.
 */
import React from 'react';
import { ChevronLeft, ChevronRight, Power, Activity, Loader2 } from 'lucide-react';
import { SidebarFrame } from './lab-frame';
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
    <SidebarFrame className={`min-w-0 ${showTerminal ? 'flex-1' : 'w-[60%] mx-auto'}`}>
      <div className="flex flex-col h-full w-full relative z-10 font-orbitron">
        <div className="flex-1 flex overflow-hidden">
          <div className={`flex flex-col min-w-0 overflow-hidden ${showTerminal ? 'w-1/2' : 'flex-1'}`}>
            <div className="flex-1 overflow-y-auto lab-scrollbar p-6">{children}</div>
          </div>
          {showTerminal && (
            <div className="w-1/2 border-l border-cyan-800/30 bg-black/40 flex flex-col min-w-0 relative">
              <div className="h-10 border-b border-cyan-800/30 flex items-center justify-between px-4 bg-cyan-950/20 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[11px] font-mono text-cyan-500/70 tracking-wider">terminal — ttyS0</span>
                </div>
                <div className="flex items-center gap-3">
                  {isRunning && termStats?.speed && (
                    <div className="text-[10px] font-mono text-emerald-400/80 flex items-center gap-1.5 bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-500/20">
                      <Activity className="w-3 h-3" />
                      {termStats.speed} mIPS
                    </div>
                  )}
                  <div className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.5)]' : 'bg-cyan-700/40'}`} />
                </div>
              </div>
              {showProgress && (
                <div className="shrink-0 px-4 py-1.5 bg-cyan-950/30 border-b border-cyan-800/20">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono text-cyan-400/80 tracking-wide">{progressLabel}</span>
                    {downloadProgress?.phase === 'decompressing' && (
                      <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />
                    )}
                  </div>
                  <div className="w-full h-1 bg-cyan-900/40 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 rounded-full transition-all duration-200 ease-out"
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
        <div className="h-14 border-t border-cyan-800/30 bg-cyan-950/10 flex items-center justify-between px-6 shrink-0 relative z-20">
          <div className="flex items-center gap-2">
            <Button variant="secondary" shape="simple" onClick={() => hasPrev && onNavigateTopic(activeTopicIndex - 1)} disabled={!hasPrev} className={`!px-3 !py-1 text-[12px] !mb-0 ${!hasPrev ? 'opacity-30 cursor-not-allowed' : ''}`}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous Topic
            </Button>
            <Button variant="default" shape="simple" onClick={() => hasNext && onNavigateTopic(activeTopicIndex + 1)} disabled={!hasNext} className={`!px-3 !py-1 text-[12px] !mb-0 ${!hasNext ? 'opacity-30 cursor-not-allowed' : ''}`}>
              Next Topic <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] font-mono text-cyan-500/70">{activeTopicIndex + 1} / {totalTopics}</span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalTopics }, (_, i) => (
                <button aria-label={`Navigate to topic ${i + 1}`} type="button" key={i} onClick={() => onNavigateTopic(i)} className={`rounded-full transition-all duration-200 cursor-pointer ${i === activeTopicIndex ? 'w-2 h-2 bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.4)]' : 'w-1.5 h-1.5 bg-cyan-700/30 hover:bg-cyan-600/40'}`} />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {showTerminal && (
              <Button variant={isRunning ? 'destructive' : 'success'} shape="simple" onClick={onTerminalConnect} disabled={isStarting} className="!px-4 !py-1 text-[12px] !mb-0 shadow-[0_0_15px_rgba(0,0,0,0.2)]">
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
    </SidebarFrame>
  );
}