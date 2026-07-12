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
            <div className="flex-1 overflow-y-auto lab-scrollbar px-5 pb-5 lg:px-6 lg:pb-6 pt-0">
              <div className="max-w-6xl mx-auto w-full">
                {headerActions && (
                  <div className="mb-6 flex items-center justify-end gap-2 lg:hidden">
                    {headerActions}
                  </div>
                )}
                <div className="space-y-6">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="h-10 border-t border-white/10 bg-[#0C0C0C] flex items-center justify-between px-5 sm:px-6 shrink-0 relative z-20">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => hasPrev && onNavigateTopic(activeTopicIndex - 1)}
              disabled={!hasPrev}
              className="h-7 px-3 text-xs font-mono bg-transparent hover:bg-white/[0.06] text-muted-foreground hover:text-foreground border border-white/15 transition-colors gap-1.5"
              title="Previous Topic (Alt + Left Arrow)"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => hasNext && onNavigateTopic(activeTopicIndex + 1)}
              disabled={!hasNext}
              className="h-7 px-3 text-xs font-mono bg-transparent hover:bg-white/[0.06] text-foreground hover:text-teal-300 border border-white/15 hover:border-teal-500/30 transition-colors gap-1.5"
              title="Next Topic (Alt + Right Arrow)"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}