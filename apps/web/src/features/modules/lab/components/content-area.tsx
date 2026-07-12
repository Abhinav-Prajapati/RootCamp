/**
 * Main content area layout for the lab view. Renders markdown on the left,
 * an optional terminal on the right, and topic navigation at the bottom.
 */
import { useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface ContentAreaProps {
  children: React.ReactNode;
  activeTopicIndex: number;
  totalTopics: number;
  onNavigateTopic: (index: number) => void;
  headerActions?: React.ReactNode;
}

export function ContentArea({
  children,
  activeTopicIndex,
  totalTopics,
  onNavigateTopic,
  headerActions,
}: ContentAreaProps) {
  const hasPrev = activeTopicIndex > 0;
  const hasNext = activeTopicIndex < totalTopics - 1;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft' && hasPrev) {
        e.preventDefault();
        onNavigateTopic(activeTopicIndex - 1);
      } else if (e.altKey && e.key === 'ArrowRight' && hasNext) {
        e.preventDefault();
        onNavigateTopic(activeTopicIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTopicIndex, hasPrev, hasNext, onNavigateTopic]);

  return (
    <div className={`min-w-0 flex-1 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col`}>
      <div className="flex flex-col h-full w-full relative z-10 font-sans">
        <div className="flex-1 flex overflow-hidden">
          <div className={`flex flex-col min-w-0 overflow-hidden flex-1`}>
            <div className="flex-1 overflow-y-auto lab-scrollbar p-5 sm:p-6">
              <div className="mb-6 flex items-center justify-between gap-3">
                <span className="font-mono px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-bold text-primary uppercase tracking-widest tabular-nums">
                  Topic {activeTopicIndex + 1} of {totalTopics}
                </span>
                {headerActions && (
                  <div className="flex items-center gap-2 lg:hidden">
                    {headerActions}
                  </div>
                )}
              </div>
              {children}
            </div>
          </div>
        </div>
        <div className="h-12 border-t border-white/10 bg-white/[0.02] flex items-center justify-between px-6 shrink-0 relative z-20">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => hasPrev && onNavigateTopic(activeTopicIndex - 1)}
              disabled={!hasPrev}
              className={`gap-1.5 ${!hasPrev ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Previous Topic (Alt + Left Arrow)"
            >
              <ChevronLeft className="size-4" />
              <span>Prev Topic</span>
              <kbd className="hidden sm:inline-flex h-4 items-center rounded border border-border/40 bg-muted/40 px-1 font-mono text-xs text-muted-foreground">
                Alt ←
              </kbd>
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => hasNext && onNavigateTopic(activeTopicIndex + 1)}
              disabled={!hasNext}
              className={`gap-1.5 ${!hasNext ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Next Topic (Alt + Right Arrow)"
            >
              <span>Next Topic</span>
              <ChevronRight className="size-4" />
              <kbd className="hidden sm:inline-flex h-4 items-center rounded border border-primary-foreground/30 bg-primary-foreground/10 px-1 font-mono text-xs text-primary-foreground">
                Alt →
              </kbd>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}