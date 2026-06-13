/**
 * Main content area layout for the lab view. Renders markdown on the left,
 * an optional terminal on the right, and topic navigation at the bottom.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ContentAreaProps {
  children: React.ReactNode;
  activeTopicIndex: number;
  totalTopics: number;
  onNavigateTopic: (index: number) => void;
}

export function ContentArea({
  children,
  activeTopicIndex,
  totalTopics,
  onNavigateTopic,
}: ContentAreaProps) {
  const hasPrev = activeTopicIndex > 0;
  const hasNext = activeTopicIndex < totalTopics - 1;

  return (
    <div className={`min-w-0 flex-1 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col`}>
      <div className="flex flex-col h-full w-full relative z-10 font-sans">
        <div className="flex-1 flex overflow-hidden">
          <div className={`flex flex-col min-w-0 overflow-hidden flex-1`}>
            <div className="flex-1 overflow-y-auto lab-scrollbar p-6">
              <div className="mb-6 flex items-center">
                <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary uppercase tracking-widest">
                  Topic {activeTopicIndex + 1} of {totalTopics}
                </span>
              </div>
              {children}
            </div>
          </div>
        </div>
        <div className="h-14 border-t border-white/10 bg-white/[0.02] flex items-center justify-between px-6 shrink-0 relative z-20">
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => hasPrev && onNavigateTopic(activeTopicIndex - 1)} disabled={!hasPrev} className={!hasPrev ? 'opacity-50 cursor-not-allowed' : ''}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous Topic
            </Button>
            <Button variant="default" size="sm" onClick={() => hasNext && onNavigateTopic(activeTopicIndex + 1)} disabled={!hasNext} className={`bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white border-0 ${!hasNext ? 'opacity-50 cursor-not-allowed' : ''}`}>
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
        </div>
      </div>
    </div>
  );
}