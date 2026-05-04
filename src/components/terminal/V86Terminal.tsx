// src/components/terminal/VmTerminal.tsx
import { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, type Stats } from '@/emulator-manager';

import { TerminalSquare, Play, Square, Activity } from 'lucide-react';
import { Button } from "@/components/ui/button";

interface VmTerminalProps {
  manager: LinuxEmulatorManager | null;
  title?: string;
  port?: 0 | 1;
}

export function V86Terminal({ manager, title = "LINUX VM", port = 0 }: VmTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const wakeupPending = useRef(false);

  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);

  // Initialize xterm
  useEffect(() => {
    if (!containerRef.current || !manager) return;

    const term = new Terminal({
      convertEol: true,
      theme: {
        background: 'transparent',
        foreground: '#a3a3a3',
        cursor: '#3b82f6',
        cursorAccent: '#ffffff',
        selectionBackground: 'rgba(59, 130, 246, 0.3)',
        black: '#000000', red: '#ef4444', green: '#22c55e', yellow: '#eab308',
        blue: '#3b82f6', magenta: '#d946ef', cyan: '#06b6d4', white: '#ffffff',
      },
      fontFamily: '"Fira Code", monospace',
      fontSize: 14,
      cursorBlink: true,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    fitAddon.fit();

    term.writeln('\x1b[34m[System]\x1b[0m Ready to connect. Click "Start" to boot the VM...');
    termRef.current = term;

    // Handle dynamic resizing
    const resizeObserver = new ResizeObserver(() => {
      setTimeout(() => {
        if (containerRef.current?.clientHeight && containerRef.current?.clientWidth) {
          try { fitAddon.fit(); } catch (e) { /* Ignore unmount errors */ }
        }
      }, 10);
    });
    resizeObserver.observe(containerRef.current);

    // Handle Data I/O
    const handleData = (data: string) => {
      port === 0 ? manager.sendSerial0(data) : manager.sendSerial1(data);
    };
    const handleOutput = (char: string) => term.write(char);

    term.onData(handleData);
    const eventName = port === 0 ? 'serial0_output' : 'serial1_output';
    manager.on(eventName as any, handleOutput);

    return () => {
      resizeObserver.disconnect();
      manager.off(eventName as any, handleOutput);
      term.dispose();
    };
  }, [manager, port]);

  // Handle Stats & Wakeup ping
  useEffect(() => {
    if (!manager) return;

    const handleStats = (data: Stats) => {
      setStats(data);
      if (wakeupPending.current && Number(data.speed) > 0) {
        port === 0 ? manager.sendSerial0('\r') : manager.sendSerial1('\r');
        wakeupPending.current = false;
      }
    };

    manager.on('stats', handleStats);
    return () => manager.off('stats', handleStats);
  }, [manager, port]);

  const handleStart = () => {
    manager?.start();
    setIsRunning(true);
    if (termRef.current) {
      termRef.current.clear();
      termRef.current.writeln('\x1b[32m[System]\x1b[0m Resuming system state...');
    }
    wakeupPending.current = true;
  };

  const handleStop = () => {
    manager?.stop();
    setIsRunning(false);
    setStats(null);
    if (termRef.current) {
      termRef.current.writeln('');
      termRef.current.writeln('\x1b[31m[EXITED]\x1b[0m');
    }
  };

  // Derive connection state based on actual instruction processing speed
  const isActuallyConnected = isRunning && stats && Number(stats.speed) > 0;
  const isConnecting = isRunning && (!stats || Number(stats.speed) === 0);

  return (
    <div className="flex-1 bg-[#030712] p-4 md:p-6 flex flex-col relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-105 h-105 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="flex-1 border border-blue-500/30 rounded-xl bg-black/80 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden relative z-10">
        <div className="h-12 border-b border-blue-500/20 bg-[#0a0f1c]/80 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <TerminalSquare className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-xs font-bold text-blue-500 tracking-wider uppercase">{title}</div>
              <div className="text-[10px] text-gray-500">ttyS{port} - Serial {port}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isRunning && (
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-gray-400 bg-gray-900/50 px-2.5 py-1 rounded-md border border-gray-800">
                <Activity className="w-3 h-3 text-blue-400" />
                <span>{stats?.speed || '0.0'} mIPS</span>
              </div>
            )}

            {!isRunning ? (
              <Button onClick={handleStart} size="sm" className="h-7 text-xs bg-blue-600 hover:bg-blue-500 text-white">
                <Play className="w-3 h-3 mr-1.5" /> Connect
              </Button>
            ) : (
              <Button onClick={handleStop} size="sm" variant="default" className="h-7 text-xs">
                <Square className="w-3 h-3 mr-1.5" /> Disconnect
              </Button>
            )}

            {/* DYNAMIC CONNECTION PILL */}
            {isRunning && (
              <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border ${isActuallyConnected ? 'text-green-500 bg-green-500/10 border-green-500/20' : 'text-orange-500 bg-orange-500/10 border-orange-500/20'}`}>
                <span className="relative flex h-2 w-2">
                  {/* Only ping the animation while it is trying to connect */}
                  {isConnecting && (
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isConnecting ? 'bg-orange-400' : 'bg-green-400'} opacity-75`}></span>
                  )}
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isActuallyConnected ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                </span>
                {isActuallyConnected ? 'CONNECTED' : 'CONNECTING...'}
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 p-4 overflow-hidden bg-transparent">
          <div ref={containerRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}