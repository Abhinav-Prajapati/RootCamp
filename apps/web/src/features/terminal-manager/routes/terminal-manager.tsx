import { useCallback } from 'react';

import { Navbar } from '@/components/navbar';
import { DotPattern } from "@/components/ui/dot-pattern";
import { useEmulatorStore } from '@/features/emulator/store';

import { SnapshotControl } from '../components/snapshot-control';
import { StatsPanel } from '../components/stats-panel';
import { TerminalView } from '../components/terminal-view';

function TerminalManagerContent() {
  const { manager, stats } = useEmulatorStore();

  const handleSaveState = useCallback(() => {
    if (!manager) return;
    
    // Listen for the state_saved event
    const handleStateSaved = (state: ArrayBuffer) => {
      // Create a blob and download it
      const blob = new Blob([state], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `emulator-state-${Date.now()}.bin`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      // Remove the listener after handling
      manager.off('state_saved', handleStateSaved);
    };
    
    manager.on('state_saved', handleStateSaved);
    manager.saveState();
  }, [manager]);

  const handleLoadState = useCallback((buffer: ArrayBuffer) => {
    manager?.loadState(buffer);
  }, [manager]);

  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col relative transition-colors duration-300">
      <DotPattern
        className="fixed inset-0 z-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
        width={24}
        height={24}
        cr={0.8}
      />
      {/* Top gradient fade */}
      <div className="fixed inset-x-0 top-0 h-60 bg-gradient-to-b from-background via-background/60 to-transparent z-[1] pointer-events-none" />

      <div className="relative z-[2] flex flex-col flex-1">
        <Navbar />

        <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 pt-24 max-w-[1600px] w-full mx-auto">

          {/* Controls Section */}
          <div className="w-full lg:w-80 flex flex-col shrink-0 gap-6">
            <StatsPanel stats={stats} />
            <SnapshotControl
              onSaveState={handleSaveState}
              onLoadState={handleLoadState}
            />
          </div>

          {/* Terminals Section */}
          <div className="flex-1 flex flex-col xl:flex-row gap-4 min-w-0 h-full">
            <TerminalView
              port={0}
              title="Terminal TTY 0"
              subtitle="ttyS0 / Serial 0"
            />
            <TerminalView
              port={1}
              title="Terminal TTY 1"
              subtitle="ttyS1 / Serial 1"
            />
          </div>

        </div>
      </div>
    </div>
  );
}

export const TerminalManagerPage = () => {
  return <TerminalManagerContent />;
};