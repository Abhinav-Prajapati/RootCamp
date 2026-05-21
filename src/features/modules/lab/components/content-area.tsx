import React from 'react';
import { ChevronLeft, ChevronRight, Trash2, RotateCcw, Power, ChevronDown, Activity } from 'lucide-react';
import { useLabUIStore } from '../store/lab-ui-store';
import { SidebarFrame } from './lab-frame';
import { Button } from '@/components/ui/button';

interface ContentAreaProps {
  children: React.ReactNode;
  /** The embedded terminal element (rendered by parent) */
  terminalSlot?: React.ReactNode;
  /** Whether the active topic has tasks (controls terminal visibility) */
  hasTasks: boolean;
  /** Current topic index */
  activeTopicIndex: number;
  /** Total number of topics */
  totalTopics: number;
  /** Navigate to a topic */
  onNavigateTopic: (index: number) => void;
  /** Terminal control callbacks */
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
  onTerminalClear,
  onTerminalReset,
}: ContentAreaProps) {
  const isRunning = useLabUIStore(s => s.isRunning);
  const termStats = useLabUIStore(s => s.termStats);

  const hasPrev = activeTopicIndex > 0;
  const hasNext = activeTopicIndex < totalTopics - 1;
  const showTerminal = hasTasks;

  return (
    <SidebarFrame className={`min-w-0 ${showTerminal ? 'flex-1' : 'w-[60%] mx-auto'}`}>
      <div className="flex flex-col h-full w-full">
        {/* Main content row */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Learning content side */}
          <div className={`flex flex-col min-w-0 overflow-hidden ${showTerminal ? 'w-1/2' : 'flex-1'}`}>
            <div className="flex-1 overflow-y-auto lab-scrollbar px-8 pt-4 pb-6">
              {children}
            </div>
          </div>

          {/* Embedded terminal side */}
          {showTerminal && (
            <div className="w-1/2 flex flex-col min-w-0 overflow-hidden bg-[#020810]/60 border-l border-cyan-900/15">
              {/* iTerm-style minimal header */}
              <div className="h-9 shrink-0 flex items-center px-4 gap-2 bg-[#0a1525]/50 border-b border-cyan-900/10">
                {/* Traffic light dots */}
                <div className="flex items-center gap-1.5 mr-2">
                  <div className="w-[10px] h-[10px] rounded-full bg-[#ff5f57] opacity-80 hover:opacity-100 transition-opacity" />
                  <div className="w-[10px] h-[10px] rounded-full bg-[#febc2e] opacity-80 hover:opacity-100 transition-opacity" />
                  <div className="w-[10px] h-[10px] rounded-full bg-[#28c840] opacity-80 hover:opacity-100 transition-opacity" />
                </div>
                <span className="text-[11px] text-cyan-400/50 font-mono tracking-wider">terminal — ttyS0</span>
                <div className="ml-auto flex items-center gap-2">
                  {isRunning && termStats?.speed && (
                    <div className="flex items-center gap-1 text-[10px] text-cyan-500/40 font-mono">
                      <Activity className="w-2.5 h-2.5" />
                      {termStats.speed} mIPS
                    </div>
                  )}
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.5)]' : 'bg-cyan-700/40'}`}
                  />
                </div>
              </div>
              {/* Terminal canvas */}
              <div className="flex-1 overflow-hidden">
                {terminalSlot}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar */}
        <div className="shrink-0 flex items-center justify-between px-2 py-2 border-t border-cyan-900/10">
          {/* Left: Topic navigation group */}
          <div className="flex items-center gap-1 px-2">
            <Button
              variant="secondary"
              shape="flat"
              onClick={() => hasPrev && onNavigateTopic(activeTopicIndex - 1)}
              disabled={!hasPrev}
              className={`!px-3 !py-1 text-[12px] !mb-0 ${!hasPrev ? 'opacity-30 cursor-not-allowed' : ''}`}
            >
              <ChevronLeft className="w-3.5 h-3.5 mr-1" />
              Previous Topic
            </Button>
            <Button
              variant="default"
              shape="flat"
              onClick={() => hasNext && onNavigateTopic(activeTopicIndex + 1)}
              disabled={!hasNext}
              className={`!px-3 !py-1 text-[12px] !mb-0 ${!hasNext ? 'opacity-30 cursor-not-allowed' : ''}`}
            >
              Next Topic
              <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>

          {/* Center: Pagination dots */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-cyan-400/50 font-mono mr-2">
              {activeTopicIndex + 1} / {totalTopics}
            </span>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalTopics }, (_, i) => (
                <button
                  key={i}
                  onClick={() => onNavigateTopic(i)}
                  className={`rounded-full transition-all duration-200 cursor-pointer
                    ${i === activeTopicIndex
                      ? 'w-2 h-2 bg-cyan-400 shadow-[0_0_6px_rgba(6,182,212,0.4)]'
                      : 'w-1.5 h-1.5 bg-cyan-700/30 hover:bg-cyan-600/40'
                    }`}
                />
              ))}
            </div>
          </div>

          {/* Right: Terminal connect */}
          <div className="flex items-center px-2">
            {showTerminal && (
              <Button
                variant={isRunning ? 'destructive' : 'success'}
                shape="flat"
                onClick={onTerminalConnect}
                className="!px-3 !py-1 text-[11px] !mb-0"
              >
                <Power className="w-3 h-3 mr-1" />
                {isRunning ? 'Disconnect' : 'Connect'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </SidebarFrame>
  );
}
