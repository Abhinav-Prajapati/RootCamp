// src/pages/TerminalPage.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, type Stats } from '../emulator-manager';

import {
  User, Circle, CheckCircle2,
  TerminalSquare, Lightbulb, Flag, Play, Square, Activity
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// MOCK DATA
const roomData = {
  title: "Intro to Linux",
  progress: 0,
  tags: [
    { label: "LINUX FUNDAMENTALS", color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
    { label: "BEGINNER", color: "text-gray-400 bg-gray-800/50 border-gray-700/50" },
    { label: "50 XP", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" }
  ],
  tasks: [
    { id: "task-1", title: "Task 1", subtitle: "Who Are You? (`whoami`)", isCompleted: false },
    { id: "task-2", title: "Task 2", subtitle: "What's Here? (`ls`)", isCompleted: false },
    { id: "task-3", title: "Task 3", subtitle: "Read the File (`cat`)", isCompleted: false },
    { id: "task-4", title: "Task 4", subtitle: "Mission Complete", isCompleted: false }
  ]
};

const TaskFlagForm = () => {
  return (
    <div className="mt-6 bg-[#030712] border border-blue-500/20 rounded-lg p-4 shadow-inner">
      <div className="flex items-center gap-2 mb-3">
        <Flag className="w-4 h-4 text-blue-500" />
        <span className="text-xs font-bold tracking-wider text-blue-500 uppercase">
          Flag Required
        </span>
      </div>

      <p className="text-sm text-gray-300 mb-4">
        What user are you operating as?
      </p>

      <div className="flex items-center gap-3">
        <Input
          placeholder="r***"
          className="bg-[#0a0f1c] border-blue-500/30 text-gray-200 placeholder:text-gray-600 focus-visible:ring-blue-500/50 flex-1 font-mono"
        />
        <Button className="bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
          Submit
        </Button>
        <Button variant="neonOutline" className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 px-3">
          <Lightbulb className="w-4 h-4 mr-1.5" /> Hint
        </Button>
      </div>
    </div>
  );
};

const Task1Content = () => (
  <div className="text-sm text-gray-400 leading-relaxed space-y-4 pt-2">
    <p>Before anything else, confirm your identity on this machine.</p>
    <p>On any system you access, knowing <em className="text-gray-300">who you're running as</em> is the first thing you verify. If you're root, you have full control.</p>
    <div className="flex items-center gap-2">
      <span className="font-semibold text-gray-300">Do it:</span>
      <code className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-mono text-xs">
        whoami
      </code>
    </div>
    <p>One word comes back. That's your answer.</p>
    <TaskFlagForm />
  </div>
);

const TerminalSidebar = () => {
  return (
    <div className="w-105 bg-[#0a0f1c] border-r border-blue-500/20 flex flex-col h-full z-10 relative">
      {/* Top Nav */}
      <div className="h-14 border-b border-blue-500/10 flex items-center px-4 gap-2 shrink-0">
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-blue-500/10">
          <TerminalSquare className="w-4 h-4 mr-2" /> Missions
        </Button>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white hover:bg-blue-500/10">
          <User className="w-4 h-4 mr-2" /> Profile
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6">
          {/* Room Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-4">{roomData.title}</h1>
            <div className="flex flex-wrap gap-2 mb-6">
              {roomData.tags.map((tag, idx) => (
                <Badge key={idx} variant="outline" className={`text-[10px] tracking-wider font-mono ${tag.color}`}>
                  {tag.label}
                </Badge>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Room progress</span>
                <span className="text-blue-500 font-mono">{roomData.progress}%</span>
              </div>
              <Progress value={roomData.progress} className="h-1.5 bg-gray-800" />
            </div>
          </div>

          {/* Tasks Accordion */}
          <Accordion type="single" defaultValue="task-1" collapsible className="space-y-3">
            {roomData.tasks.map((task) => (
              <AccordionItem
                key={task.id}
                value={task.id}
                className="bg-[#030712] border border-blue-500/20 rounded-lg px-4 data-[state=open]:border-blue-500/50 data-[state=open]:shadow-[0_0_15px_rgba(59,130,246,0.1)] transition-all overflow-hidden"
              >
                <AccordionTrigger className="hover:no-underline py-4">
                  <div className="flex items-center gap-3 text-left">
                    {task.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-600 shrink-0" />
                    )}
                    <div>
                      <div className="font-semibold text-sm text-gray-200">{task.title}</div>
                      <div className="text-xs text-gray-500 font-mono mt-0.5">{task.subtitle}</div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-5">
                  {task.id === "task-1" ? <Task1Content /> : <div className="text-gray-500 italic">Task details...</div>}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ScrollArea>
    </div>
  );
};

interface TerminalWorkspaceProps {
  manager: LinuxEmulatorManager | null;
}

const TerminalWorkspace: React.FC<TerminalWorkspaceProps> = ({ manager }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const wakeupPending = useRef(false);
  const termRef = useRef<Terminal | null>(null);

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
        black: '#000000',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#eab308',
        blue: '#3b82f6',
        magenta: '#d946ef',
        cyan: '#06b6d4',
        white: '#ffffff',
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

    const resizeObserver = new ResizeObserver(() => {
      // Small timeout to prevent resize loop errors
      setTimeout(() => {
        if (containerRef.current?.clientHeight && containerRef.current?.clientWidth) {
          try {
            fitAddon.fit();
          } catch (e) {
            // Ignore errors if component is unmounting
          }
        }
      }, 10);
    });

    resizeObserver.observe(containerRef.current);

    const handleData = (data: string) => {
      manager.sendSerial0(data);
    };

    const handleOutput = (char: string) => {
      term.write(char);
    };

    term.onData(handleData);
    manager.on('serial0_output', handleOutput);

    return () => {
      resizeObserver.disconnect();
      manager.off('serial0_output', handleOutput);
      term.dispose();
    };
  }, [manager]);


  // Handle Emulator Stats (MIPS)
  useEffect(() => {
    if (!manager) return;

    const handleStats = (data: Stats) => {
      setStats(data);

      // If we are waiting to wake the terminal, and the VM CPU has started
      // reporting speed (> 0), we know with 100% certainty it is ready for input.
      if (wakeupPending.current && Number(data.speed) > 0) {
        manager.sendSerial0('\r');
        wakeupPending.current = false; // Disarm the trigger so it only fires once
      }
    };

    manager.on('stats', handleStats);

    return () => {
      manager.off('stats', handleStats);
    };
  }, [manager]);

  const handleStart = () => {
    manager?.start();
    setIsRunning(true);

    if (termRef.current) {
      termRef.current.clear();
      termRef.current.writeln('\x1b[32m[System]\x1b[0m Resuming system state...');
    }
    // Arm the trigger. The stats listener will handle the rest.
    wakeupPending.current = true;
  };

  const handleStop = () => {
    manager?.stop();
    setIsRunning(false);
    setStats(null);
  };

  return (
    <div className="flex-1 bg-[#030712] p-4 md:p-6 flex flex-col relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-105 h-105 bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Terminal Container */}
      <div className="flex-1 border border-blue-500/30 rounded-xl bg-black/80 backdrop-blur-md shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden relative z-10">

        {/* Terminal Header with Controls */}
        <div className="h-12 border-b border-blue-500/20 bg-[#0a0f1c]/80 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <TerminalSquare className="w-4 h-4 text-blue-500" />
            <div>
              <div className="text-xs font-bold text-blue-500 tracking-wider">LINUX VM</div>
              <div className="text-[10px] text-gray-500">ttyS0 - Serial 0</div>
            </div>
          </div>

          <div className="flex items-center gap-4">

            {/* Live MIPS Counter (Only shows when running) */}
            {isRunning && (
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-gray-400 bg-gray-900/50 px-2.5 py-1 rounded-md border border-gray-800">
                <Activity className="w-3 h-3 text-blue-400" />
                <span>{stats?.speed || '0.0'} mIPS</span>
              </div>
            )}

            {/* Start / Stop Toggle */}
            {!isRunning ? (
              <Button onClick={handleStart} size="sm" className="h-7 text-xs bg-blue-600 hover:bg-blue-500 text-white">
                <Play className="w-3 h-3 mr-1.5" /> Start
              </Button>
            ) : (
              <Button onClick={handleStop} size="sm" variant="default" className="h-7 text-xs">
                <Square className="w-3 h-3 mr-1.5" /> Stop
              </Button>
            )}

            {/* Connection Status Badge */}
            <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border ${isRunning ? 'text-blue-500 bg-blue-500/10 border-blue-500/20' : 'text-gray-500 bg-gray-800/50 border-gray-700/50'}`}>
              {isRunning && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
              )}
              {isRunning ? 'CONNECTED' : 'OFFLINE'}
            </div>
          </div>
        </div>

        {/* Terminal Body (xterm mounts here) */}
        {/* ensure parent has flex-1 and overflow-hidden so ResizeObserver can measure bounds properly */}
        <div className="flex-1 p-4 overflow-hidden bg-transparent">
          <div ref={containerRef} className="w-full h-full" />
        </div>

      </div>
    </div>
  );
};

export default function TerminalPage() {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);

  useEffect(() => {
    const managerInstance = new LinuxEmulatorManager('/worker.js');
    setManager(managerInstance);

    managerInstance.on('error', (msg: string) => {
      console.error("Emulator Error:", msg);
    });

    return () => {
      managerInstance.terminate();
    };
  }, []);

  return (
    <div className="flex h-screen w-full bg-[#030712] text-white overflow-hidden font-sans">
      <TerminalSidebar />
      <TerminalWorkspace manager={manager} />
    </div>
  );
}