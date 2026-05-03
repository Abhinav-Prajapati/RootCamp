// pages/LabPage.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerminal } from 'xterm';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, type Stats } from '../emulator-manager';
import {
  TerminalSquare, Activity, Play, Square,
  Save, Upload, Shield, ChevronDown, User
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// NAVBAR COMPONENT
const LabNavbar = () => {
  return (
    <nav className="border-b border-blue-500/30 bg-[#030712]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Left Side: Logo */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-blue-500">
                <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">RootCamp</span>
          </div>

          <div className="hidden lg:flex items-center">
            <Badge variant="outline" className="bg-blue-500/10 border-blue-500/40 text-blue-400 gap-2 px-3 py-1 text-xs font-mono uppercase tracking-wider shadow-[0_0_10px_rgba(59,130,246,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Active Lab Session
            </Badge>
          </div>
        </div>

        {/* Right Side: Tools & Profile */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-blue-500/10 h-9 w-9">
            <Shield className="w-4 h-4" />
          </Button>

          <Button className="h-9 border border-blue-500/20 bg-blue-500/5 text-gray-300 hover:bg-blue-500/10 hover:border-blue-500/40 gap-2 px-3">
            <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center">
              <User className="w-3 h-3 text-blue-400" />
            </div>
            <span className="text-xs font-medium uppercase tracking-wider">Profile</span>
            <ChevronDown className="w-3 h-3 opacity-50" />
          </Button>
        </div>
      </div>
    </nav>
  );
};

// CONTROL PANEL COMPONENT
const ControlPanel: React.FC<{
  onStart: () => void;
  onStop: () => void;
  onSaveState: () => void;
  onLoadStateClick: () => void;
  isRunning: boolean;
}> = ({ onStart, onStop, onSaveState, onLoadStateClick, isRunning }) => (
  <div className="flex flex-wrap gap-3 bg-[#0a0f1c]/80 backdrop-blur-md border border-blue-500/20 p-4 rounded-xl shadow-lg">
    {!isRunning ? (
      <Button onClick={onStart} className="bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all gap-2">
        <Play className="w-4 h-4" /> Boot System
      </Button>
    ) : (
      <Button onClick={onStop} variant="default" className="bg-red-600 hover:bg-red-500 text-white font-medium shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-all gap-2">
        <Square className="w-4 h-4" /> Power Off
      </Button>
    )}

    <div className="w-px h-8 bg-blue-500/20 mx-2 self-center hidden sm:block"></div>

    <Button onClick={onSaveState} variant="neonOutline" className="border-blue-500/30 bg-[#030712] text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 gap-2">
      <Save className="w-4 h-4" /> Save Snapshot
    </Button>
    <Button onClick={onLoadStateClick} variant="neonOutline" className="border-blue-500/30 bg-[#030712] text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 gap-2">
      <Upload className="w-4 h-4" /> Load Snapshot
    </Button>
  </div>
);

// STATS PANEL COMPONENT
const StatsPanel: React.FC<{ stats: Stats | null }> = ({ stats }) => (
  <div className="bg-[#0a0f1c]/80 backdrop-blur-md border border-blue-500/20 rounded-xl p-5 flex flex-col gap-4 shadow-lg h-full">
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

// TERMINAL COMPONENT
const TerminalComponent: React.FC<{
  id: string;
  title: string;
  manager: LinuxEmulatorManager;
  portNumber: 0 | 1;
}> = ({ id, title, manager, portNumber }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new XTerminal({
      convertEol: true,
      cursorBlink: true,
      theme: {
        background: 'transparent',
        foreground: '#d1d5db',
        cursor: '#3b82f6',
        selectionBackground: 'rgba(59, 130, 246, 0.3)',
      }
    });

    term.open(containerRef.current);
    term.writeln(`\x1b[34m[System]\x1b[0m Connecting to ${title}...`);

    const handleData = (data: string) => {
      if (portNumber === 0) {
        manager.sendSerial0(data);
      } else {
        manager.sendSerial1(data);
      }
    };

    const handleOutput = (char: string) => {
      term.write(char);
    };

    term.onData(handleData);

    const event = portNumber === 0 ? 'serial0_output' : 'serial1_output';
    manager.on(event as any, handleOutput);

    return () => {
      manager.off(event as any, handleOutput);
      term.dispose();
    };
  }, [manager, portNumber, title]);

  return (
    <div className="flex-1 flex flex-col min-h-[250px] border border-blue-500/30 rounded-xl bg-black/80 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden relative z-10">
      <div className="h-10 border-b border-blue-500/20 bg-[#0a0f1c]/80 flex items-center px-4 gap-2 shrink-0">
        <TerminalSquare className="w-4 h-4 text-blue-500" />
        <span className="text-xs font-bold text-blue-500 tracking-wider uppercase">{title}</span>
      </div>
      <div
        id={id}
        ref={containerRef}
        className="flex-1 p-3 overflow-hidden bg-transparent"
      />
    </div>
  );
};

// MAIN PAGE
export const LabPage: React.FC = () => {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);

    managerInstance.on('stats', (data: Stats) => {
      setStats(data);
    });

    managerInstance.on('state_saved', (data: ArrayBuffer | Uint8Array) => {
      // dont fix data type, it can be either ArrayBuffer or Uint8Array depending on how the worker sends it
      // Fixing it will f*kup save data 
      // look for better approch later
      const blob = new Blob([data as BlobPart], { type: 'application/octet-stream' });
      const a = document.createElement('a');
      // Use a fixed filename for simplicity, or you could generate one based on timestamp or other criteria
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

  const handleStart = () => {
    manager?.start();
    setIsRunning(true);
  };

  const handleStop = () => {
    manager?.stop();
    setIsRunning(false);
    setStats(null);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans relative overflow-x-hidden">
      {/* Background Ambient Glows & Grids (Matching ModulesPage) */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-900/20 blur-[150px] pointer-events-none" />
      <div className="fixed top-[40%] left-[50%] -translate-x-1/2 w-[800px] h-[300px] rounded-[100%] bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      <div className="relative z-10 flex flex-col h-screen">
        <LabNavbar />

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".bin"
          onChange={handleFileChange}
        />

        {/* Main Lab Content Layout */}
        <div className="flex-1 flex flex-col md:flex-row gap-6 p-4 md:p-6 overflow-hidden max-w-[1600px] mx-auto w-full">

          {/* Left Column: Controls & Terminals */}
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            <ControlPanel
              onStart={handleStart}
              onStop={handleStop}
              onSaveState={handleSaveState}
              onLoadStateClick={handleLoadStateClick}
              isRunning={isRunning}
            />

            {manager && (
              <div className="flex-1 flex flex-col gap-6 overflow-hidden">
                <TerminalComponent
                  id="terminal0"
                  title="Serial 0 (ttyS0)"
                  manager={manager}
                  portNumber={0}
                />
                <TerminalComponent
                  id="terminal1"
                  title="Serial 1 (ttyS1)"
                  manager={manager}
                  portNumber={1}
                />
              </div>
            )}
          </div>

          {/* Right Column: Telemetry/Stats */}
          <div className="w-full md:w-[320px] shrink-0">
            <StatsPanel stats={stats} />
          </div>

        </div>
      </div>
    </div>
  );
};

export default LabPage;