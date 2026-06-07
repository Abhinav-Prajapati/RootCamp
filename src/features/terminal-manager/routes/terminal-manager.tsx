import { useCallback } from 'react';
import { Navbar } from '@/components/navbar';
import { SidebarFrame } from '@/features/modules/lab/components/lab-frame';
import { StatsPanel } from '../components/stats-panel';
import { SnapshotControl } from '../components/snapshot-control';
import { TerminalView } from '../components/terminal-view';
import { EmulatorProvider, useEmulator } from '@/providers/emulator-context';

function TerminalManagerContent() {
  const { manager, stats } = useEmulator();

  const handleSaveState = useCallback(() => {
    manager?.saveState();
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