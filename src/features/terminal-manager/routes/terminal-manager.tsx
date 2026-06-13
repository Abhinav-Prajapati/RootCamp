import { useCallback } from 'react';

import { Navbar } from '@/components/navbar';
import { SidebarFrame } from '@/features/modules/lab/components/lab-frame';
import { EmulatorProvider, useEmulator } from '@/providers/emulator-context';

import { SnapshotControl } from '../components/snapshot-control';
import { StatsPanel } from '../components/stats-panel';
import { TerminalView } from '../components/terminal-view';

function TerminalManagerContent() {
  const { manager, stats } = useEmulator();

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
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col pt-16 lg:pt-20">
      <Navbar />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-[1600px] w-full mx-auto">

        {/* Terminals Section */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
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

        {/* Controls Section */}
        <div className="w-full lg:w-80 flex flex-col shrink-0">
          <SidebarFrame className="h-full">
            <div className="p-5 flex flex-col gap-6 h-full overflow-y-auto">
              <StatsPanel stats={stats} />
              <SnapshotControl
                onSaveState={handleSaveState}
                onLoadState={handleLoadState}
              />
            </div>
          </SidebarFrame>
        </div>

      </div>
    </div>
  );
}

export const TerminalManagerPage = () => {
  return (
    <EmulatorProvider>
      <TerminalManagerContent />
    </EmulatorProvider>
  );
};