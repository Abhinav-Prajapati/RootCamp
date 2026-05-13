/**
 * @file TerminalManagerPage.tsx
 * @description Administrator interface for managing the headless Linux emulator,
 * capturing telemetry, and managing system state snapshots.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { LinuxEmulatorManager, type Stats } from '@/lib/emulator-manager';
import { V86Terminal, type V86TerminalHandle } from '@/components/terminal/V86Terminal';
import { Activity, Save, Upload, Play, Square } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Displays active telemetry data from the Linux Emulator.
 */
const StatsPanel: React.FC<{ stats: Stats | null }> = ({ stats }) => (
  <Card className="bg-card border-border shadow-sm">
    <CardHeader className="pb-3 border-b border-border">
      <CardTitle className="text-sm font-semibold flex items-center gap-2 text-foreground uppercase tracking-widest">
        <Activity className="w-4 h-4 text-emerald-500" />
        Telemetry
      </CardTitle>
    </CardHeader>
    <CardContent className="pt-4 space-y-3 font-mono text-sm">
      <div className="flex justify-between items-center bg-muted/50 px-3 py-2 rounded border border-border">
        <span className="text-muted-foreground text-xs uppercase">Uptime</span>
        <span className="text-foreground">{stats?.running_time || '0s'}</span>
      </div>
      <div className="flex justify-between items-center bg-muted/50 px-3 py-2 rounded border border-border">
        <span className="text-muted-foreground text-xs uppercase">Speed</span>
        <span className="text-emerald-500">{stats?.speed || '0.0'} mIPS</span>
      </div>
      <div className="flex justify-between items-center bg-muted/50 px-3 py-2 rounded border border-border">
        <span className="text-muted-foreground text-xs uppercase">Avg Speed</span>
        <span className="text-foreground">{stats?.avg_speed || '0.0'} mIPS</span>
      </div>
    </CardContent>
  </Card>
);

export default function TerminalManagerPage() {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const terminalRef0 = useRef<V86TerminalHandle>(null);
  const terminalRef1 = useRef<V86TerminalHandle>(null);

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
    <div className="h-screen bg-background text-foreground font-sans flex flex-col transition-colors duration-300">
      <Navbar />

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".bin"
        onChange={handleFileChange}
      />

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-hidden w-full max-w-7xl mx-auto">

        {/* Terminals Section - Two side by side */}
        <div className="flex-1 flex gap-4 min-w-0 overflow-hidden">

          {/* Terminal TTY 0 */}
          <div className="flex-1 flex flex-col min-w-0 border border-border rounded-xl bg-card shadow-sm overflow-hidden">
            <div className="h-14 border-b border-border bg-muted/30 flex items-center justify-between px-5 shrink-0">
              <div className="flex items-center gap-3">
                <div>
                  <div className="text-sm font-semibold text-foreground tracking-wide">
                    Terminal TTY 0
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono">ttyS0 / Serial 0</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {isRunning && (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground bg-background px-2.5 py-1 rounded-md border border-border">
                    <Activity className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{stats?.speed || '0.0'} mIPS</span>
                  </div>
                )}

                {!isRunning ? (
                  <Button
                    onClick={() => terminalRef0.current?.start()}
                    size="sm"
                    className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white border-transparent"
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Connect
                  </Button>
                ) : (
                  <Button
                    onClick={() => terminalRef0.current?.stop()}
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs"
                  >
                    <Square className="w-3.5 h-3.5 mr-1.5" /> Disconnect
                  </Button>
                )}

                {isRunning && (
                  <div className={`flex items-center gap-2 text-[11px] font-medium px-3 py-1 rounded-full border ${isConnected
                    ? 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20'
                    : 'text-amber-600 bg-amber-500/10 border-amber-500/20'
                    }`}>
                    <span className="relative flex h-2 w-2">
                      {isConnecting && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      )}
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    </span>
                    {isConnected ? 'CONNECTED' : 'CONNECTING...'}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-hidden p-3 bg-[#0a0a0a]">
              {manager && (
                <V86Terminal
                  ref={terminalRef0}
                  manager={manager}
                  port={0}
                  onStats={handleStats}
                  onRunningChange={handleRunningChange}
                  className="w-full h-full"
                />
              )}
            </div>
          </div>

          {/* Terminal TTY 1 */}
          <div className="flex-1 flex flex-col min-w-0 border border-border rounded-xl bg-card shadow-sm overflow-hidden">
            <div className="h-14 border-b border-border bg-muted/30 flex items-center justify-between px-5 shrink-0">
              <div className="flex items-center gap-3">
                <div>
                  <div className="text-sm font-semibold text-foreground tracking-wide">
                    Terminal TTY 1
                  </div>
                  <div className="text-[11px] text-muted-foreground font-mono">ttyS1 / Serial 1</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {isRunning && (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground bg-background px-2.5 py-1 rounded-md border border-border">
                    <Activity className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{stats?.speed || '0.0'} mIPS</span>
                  </div>
                )}

                {!isRunning ? (
                  <Button
                    onClick={() => terminalRef1.current?.start()}
                    size="sm"
                    className="h-8 text-xs bg-emerald-600 hover:bg-emerald-500 text-white border-transparent"
                  >
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Connect
                  </Button>
                ) : (
                  <Button
                    onClick={() => terminalRef1.current?.stop()}
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs"
                  >
                    <Square className="w-3.5 h-3.5 mr-1.5" /> Disconnect
                  </Button>
                )}

                {isRunning && (
                  <div className={`flex items-center gap-2 text-[11px] font-medium px-3 py-1 rounded-full border ${isConnected
                    ? 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20'
                    : 'text-amber-600 bg-amber-500/10 border-amber-500/20'
                    }`}>
                    <span className="relative flex h-2 w-2">
                      {isConnecting && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      )}
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    </span>
                    {isConnected ? 'CONNECTED' : 'CONNECTING...'}
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-hidden p-3 bg-[#0a0a0a]">
              {manager && (
                <V86Terminal
                  ref={terminalRef1}
                  manager={manager}
                  port={1}
                  onStats={handleStats}
                  onRunningChange={handleRunningChange}
                  className="w-full h-full"
                />
              )}
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="w-full lg:w-80 flex flex-col gap-6 shrink-0 overflow-y-auto pb-6">
          <StatsPanel stats={stats} />

          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold text-foreground uppercase tracking-widest">
                Snapshot Control
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              <Button
                onClick={handleSaveState}
                variant="outline"
                className="w-full justify-start h-10 gap-3 text-sm font-medium"
              >
                <Save className="w-4 h-4 text-muted-foreground" /> Save State
              </Button>
              <Button
                onClick={handleLoadStateClick}
                variant="outline"
                className="w-full justify-start h-10 gap-3 text-sm font-medium"
              >
                <Upload className="w-4 h-4 text-muted-foreground" /> Load State
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}