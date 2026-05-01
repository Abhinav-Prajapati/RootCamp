import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, type Stats } from './emulator-manager';

type ThemeMode = 'light' | 'dark';

const ControlPanel: React.FC<{
    onStart: () => void;
    onStop: () => void;
}> = ({ onStart, onStop }) => (
    <div className="flex gap-3">
        <button onClick={onStart} className="btn btn-primary">Start</button>
        <button onClick={onStop} className="btn btn-error">Stop</button>
    </div>
);

const StatsPanel: React.FC<{ stats: Stats | null }> = ({ stats }) => (
    <div className="flex flex-col gap-2">
        <h3 className="text-lg font-bold mb-2">Emulator Stats</h3>
        <div>
            <span className="text-base-content/70">Running: </span>
            <span>{stats?.running_time || '0s'}</span>
        </div>
        <div>
            <span className="text-base-content/70">Speed: </span>
            <span>{stats?.speed || '0.0'} mIPS</span>
        </div>
        <div>
            <span className="text-base-content/70">Avg Speed: </span>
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
            <h3 className="mb-2 text-base font-semibold">{title}</h3>
            <div
                id={id}
                ref={containerRef}
                className="flex-1 rounded-lg p-2.5 overflow-hidden min-h-[300px] bg-neutral text-neutral-content border border-base-300"
            />
        </div>
    );
};

export const App: React.FC = () => {
    const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);
    const [theme, setTheme] = useState<ThemeMode>('light');

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as ThemeMode | null;
        const systemTheme: ThemeMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        const initialTheme = savedTheme ?? systemTheme;
        setTheme(initialTheme);
        document.documentElement.setAttribute('data-theme', initialTheme);
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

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

    const toggleTheme = () => {
        setTheme((current) => (current === 'light' ? 'dark' : 'light'));
    };

    return (
        <div className="min-h-screen bg-base-100 text-base-content">
            <div className="flex items-center justify-between px-5 py-4 border-b border-base-300">
                <h1 className="text-xl font-bold">Web Linux React</h1>
                <button onClick={toggleTheme} className="btn btn-outline">
                    {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                </button>
            </div>

            <div className="flex flex-col md:flex-row h-[calc(100vh-73px)] gap-5 p-5">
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
                <div className="w-full md:w-[320px] p-5 rounded-lg overflow-y-auto bg-base-200 border border-base-300">
                    <StatsPanel stats={stats} />
                </div>
            </div>
        </div>
    );
};

export default App;
