import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, type Stats } from './emulator-manager';

const ControlPanel: React.FC<{
    onStart: () => void;
    onStop: () => void;
}> = ({ onStart, onStop }) => (
    <div className="flex gap-2.5 mb-5">
        <button onClick={onStart} className="px-5 py-2.5 rounded font-mono text-sm font-bold bg-blue-500 text-white hover:bg-blue-600 mr-2">Start</button>
        <button onClick={onStop} className="px-5 py-2.5 rounded font-mono text-sm font-bold bg-red-500 text-white hover:bg-red-600">Stop</button>
    </div>
);

const StatsPanel: React.FC<{ stats: Stats | null }> = ({ stats }) => (
    <div className="flex flex-col gap-2">
        <h3 className="font-bold text-lg mb-2">Emulator Stats</h3>
        <div className="mb-1">
            <span className="text-gray-400">Running: </span>
            <span>{stats?.running_time || '0s'}</span>
        </div>
        <div className="mb-1">
            <span className="text-gray-400">Speed: </span>
            <span>{stats?.speed || '0.0'} mIPS</span>
        </div>
        <div className="mb-1">
            <span className="text-gray-400">Avg Speed: </span>
            <span>{stats?.avg_speed || '0.0'} mIPS</span>
        </div>
    </div>
);

const TerminalComponent: React.FC<{
    id: string;
    title: string;
    manager: LinuxEmulatorManager;
    portNumber: 0 | 1;
}> = ({ id, title, manager, portNumber }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const terminalRef = useRef<Terminal | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const term = new Terminal({ convertEol: true });
        terminalRef.current = term;
        term.open(containerRef.current);
        term.writeln('Waiting for connection...');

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
    }, [manager, portNumber]);

    return (
        <div className="flex-1 flex flex-col min-h-0 mb-4">
            <h3 className="mb-2.5 text-base text-white">{title}</h3>
            <div id={id} ref={containerRef} className="flex-1 bg-black border border-neutral-800 rounded p-2.5 overflow-hidden min-h-[300px]"></div>
        </div>
    );
};

export const App: React.FC = () => {
    const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);

    useEffect(() => {
        const managerInstance = new LinuxEmulatorManager('/worker.js');
        setManager(managerInstance);

        managerInstance.on('stats', (data: Stats) => {
            setStats(data);
        });

        return () => {
            managerInstance.terminate();
        };
    }, []);

    const handleStart = () => {
        manager?.start();
    };

    const handleStop = () => {
        manager?.stop();
    };

    return (
        <div className="flex flex-col md:flex-row h-screen gap-5 p-5">
            <div className="flex-1 flex flex-col gap-5 min-w-0">
                <ControlPanel onStart={handleStart} onStop={handleStop} />
                {manager && (
                    <>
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
                    </>
                )}
            </div>
            <div className="w-full md:w-[320px] p-5 bg-black border border-neutral-800 rounded overflow-y-auto">
                <StatsPanel stats={stats} />
            </div>
        </div>
    );
};

export default App;
