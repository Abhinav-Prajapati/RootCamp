import React, { useEffect, useRef, useState, useCallback } from 'react';
import { LinuxEmulatorManager, type Stats } from '@/lib/emulator-manager';
import { V86Terminal, type V86TerminalHandle } from '@/components/terminal/V86Terminal';
import {
  Activity, Save, Upload, ShieldAlert, Play, Square
} from 'lucide-react';
import { Button } from "@/components/ui/button";

// STATS PANEL COMPONENT
const StatsPanel: React.FC<{ stats: Stats | null }> = ({ stats }) => (
  <div className="bg-[#0a0f1c]/80 backdrop-blur-md border border-blue-500/20 rounded-xl p-5 flex flex-col gap-4 shadow-lg">
    <div className="flex items-center gap-2 mb-2 border-b border-blue-500/20 pb-3">
      <Activity className="w-5 h-5 text-blue-500" />
      <h3 className="text-sm font-bold text-gray-200 tracking-wider uppercase">Telemetry</h3>
    </div>
    <div className="space-y-4 font-mono text-sm">
      <div className="flex justify-between items-center bg-black/40 px-3 py-2 rounded border border-blue-500/10">
        <span className="text-gray-500">Uptime</span>
        <span className="text-blue-400">{stats?.running_time || '0s'}</span>
      </div>
      <div className="flex justify-between items-center bg-black/40 px-3 py-2 rounded border border-blue-500/10">
        <span className="text-gray-500">Speed</span>
        <span className="text-emerald-400">{stats?.speed || '0.0'} mIPS</span>
      </div>
      <div className="flex justify-between items-center bg-black/40 px-3 py-2 rounded border border-blue-500/10">
        <span className="text-gray-500">Avg Speed</span>
        <span className="text-blue-400">{stats?.avg_speed || '0.0'} mIPS</span>
      </div>
    </div>
  </div>
);

// MAIN PAGE
export default function TerminalManagerPage() {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<V86TerminalHandle>(null);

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

  const handleSaveState = () => manager?.saveState();
  const handleLoadStateClick = () => fileInputRef.current?.click();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      manager?.loadState(buffer);
    } catch (err) {
      console.error('Error reading file:', err);
      alert('Could not read the state file.');
    } finally {
      event.target.value = '';
    }
  };

  const handleStats = useCallback((s: Stats) => setStats(s), []);
  const handleRunningChange = useCallback((r: boolean) => {
    setIsRunning(r);
    if (!r) setStats(null);
  }, []);

  const isConnected = isRunning && Number(stats?.speed) > 0;
  const isConnecting = isRunning && !isConnected;

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans relative overflow-x-hidden">
      {/* Background Ambient Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-125 h-125 rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-150 h-150 rounded-full bg-blue-900/20 blur-[150px] pointer-events-none" />

      <div className="relative z-10 flex flex-col h-screen w-full">
        {/* Navbar */}
        <div className="h-16 flex items-center justify-between border-b border-blue-500/20 px-6 shrink-0">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-blue-500" />
            <h1 className="text-xl font-bold tracking-tight text-gray-100">Terminal Manager</h1>
          </div>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".bin"
          onChange={handleFileChange}
        />

        {/* Main Content Layout */}
        <div className="flex-1 flex flex-row gap-6 p-6 overflow-hidden w-full">

          {/* Left Column: Terminal (70%) */}
          <div className="w-[70%] flex flex-col min-w-0 border border-blue-500/30 rounded-xl bg-black/80 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden">
            {/* Terminal header bar */}
            <div className="h-12 border-b border-blue-500/20 bg-[#0a0f1c]/80 flex items-center justify-between px-4 shrink-0">
              <div className="flex items-center gap-3">
                <div>
                  <div className="text-xs font-bold text-blue-500 tracking-wider uppercase font-mono">
                    Root Terminal (ttyS0)
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono">Serial 0</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* mIPS */}
                {isRunning && (
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-gray-400 bg-gray-900/50 px-2.5 py-1 rounded-md border border-gray-800">
                    <Activity className="w-3 h-3 text-blue-400" />
                    <span>{stats?.speed || '0.0'} mIPS</span>
                  </div>
                )}

                {/* Connect / Disconnect */}
                {!isRunning ? (
                  <Button
                    onClick={() => terminalRef.current?.start()}
                    size="sm"
                    className="h-7 text-xs bg-blue-600 hover:bg-blue-500 text-white"
                  >
                    <Play className="w-3 h-3 mr-1.5" /> Connect
                  </Button>
                ) : (
                  <Button
                    onClick={() => terminalRef.current?.stop()}
                    size="sm"
                    variant="default"
                    className="h-7 text-xs"
                  >
                    <Square className="w-3 h-3 mr-1.5" /> Disconnect
                  </Button>
                )}

                {/* Status pill */}
                {isRunning && (
                  <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border ${
                    isConnected
                      ? 'text-green-500 bg-green-500/10 border-green-500/20'
                      : 'text-orange-500 bg-orange-500/10 border-orange-500/20'
                  }`}>
                    <span className="relative flex h-2 w-2">
                      {isConnecting && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
                      )}
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-green-500' : 'bg-orange-500'}`} />
                    </span>
                    {isConnected ? 'CONNECTED' : 'CONNECTING...'}
                  </div>
                )}
              </div>
            </div>

            {/* Raw terminal canvas */}
            <div className="flex-1 overflow-hidden p-4">
              {manager && (
                <V86Terminal
                  ref={terminalRef}
                  manager={manager}
                  port={0}
                  onStats={handleStats}
                  onRunningChange={handleRunningChange}
                  className="w-full h-full"
                />
              )}
            </div>
          </div>

          {/* Right Column: Telemetry & Snapshots (30%) */}
          <div className="w-[30%] flex flex-col gap-6 shrink-0 overflow-y-auto">
            <StatsPanel stats={stats} />

            <div className="bg-[#0a0f1c]/80 backdrop-blur-md border border-blue-500/20 p-5 rounded-xl shadow-lg flex flex-col gap-4">
              <h3 className="text-sm font-bold text-gray-200 tracking-wider uppercase border-b border-blue-500/20 pb-3">Snapshot Control</h3>
              <Button onClick={handleSaveState} variant="neonOutline" className="w-full justify-start border-blue-500/30 bg-[#030712] text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 gap-3 h-12">
                <Save className="w-5 h-5" /> Save Snapshot
              </Button>
              <Button onClick={handleLoadStateClick} variant="neonOutline" className="w-full justify-start border-blue-500/30 bg-[#030712] text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 gap-3 h-12">
                <Upload className="w-5 h-5" /> Load Snapshot
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
