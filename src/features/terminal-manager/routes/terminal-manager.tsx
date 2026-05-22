import { useEffect, useState, useCallback } from 'react';
import { LinuxEmulatorManager, type Stats } from '@/lib/emulator-manager';
import { Navbar } from '@/components/navbar';
import { SidebarFrame } from '@/features/modules/lab/components/lab-frame';
import { StatsPanel } from '../components/stats-panel';
import { SnapshotControl } from '../components/snapshot-control';
import { TerminalView } from '../components/terminal-view';

export const TerminalManagerPage = () => {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);

    managerInstance.on('state_saved', (data: ArrayBuffer | Uint8Array) => {
      const blob = new Blob([data as BlobPart], { type: 'application/octet-stream' });
      const a = document.createElement('a');
      a.download = 'v86state.bin';
      const downloadUrl = window.URL.createObjectURL(blob);
      a.href = downloadUrl;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);
    });

    managerInstance.on('error', (msg: string) => {
      alert(msg);
    });

    return () => {
      managerInstance.terminate();
    };
  }, []);

  const handleSaveState = useCallback(() => {
    manager?.saveState();
  }, [manager]);

  const handleLoadState = useCallback((buffer: ArrayBuffer) => {
    manager?.loadState(buffer);
  }, [manager]);

  const handleStatsUpdate = useCallback((s: Stats) => {
    // Only update stats if it's from the active/connected terminal
    setStats(s);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col pt-16 lg:pt-20">
      <Navbar />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-[1600px] w-full mx-auto">

        {/* Terminals Section */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          {manager && (
            <>
              <TerminalView
                manager={manager}
                port={0}
                title="Terminal TTY 0"
                subtitle="ttyS0 / Serial 0"
                onStatsUpdate={handleStatsUpdate}
              />
              <TerminalView
                manager={manager}
                port={1}
                title="Terminal TTY 1"
                subtitle="ttyS1 / Serial 1"
                onStatsUpdate={handleStatsUpdate}
              />
            </>
          )}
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
};