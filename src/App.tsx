import React, { useEffect, useRef, useState } from 'react';
import { Terminal } from 'xterm';
import 'xterm/css/xterm.css';
import { LinuxEmulatorManager, Stats } from './emulator-manager';

const ControlPanel: React.FC<{
    onStart: () => void;
    onStop: () => void;
}> = ({ onStart, onStop }) => (
    <div className="control-panel">
        <button onClick={onStart} className="btn btn-primary">Start</button>
        <button onClick={onStop} className="btn btn-danger">Stop</button>
    </div>
);

const StatsPanel: React.FC<{ stats: Stats | null }> = ({ stats }) => (
    <div className="stats-panel">
        <h3>Emulator Stats</h3>
        <div className="stat-item">
            <span>Running:</span>
            <span>{stats?.running_time || '0s'}</span>
        </div>
        <div className="stat-item">
            <span>Speed:</span>
            <span>{stats?.speed || '0.0'} mIPS</span>
        </div>
        <div className="stat-item">
            <span>Avg Speed:</span>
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
        <div className="terminal-container">
            <h3>{title}</h3>
            <div id={id} ref={containerRef} className="terminal-box"></div>
        </div>
    );
};

export const App: React.FC = () => {
    const managerRef = useRef<LinuxEmulatorManager | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);

    useEffect(() => {
        const manager = new LinuxEmulatorManager('/worker.js');
        managerRef.current = manager;

        manager.on('stats', (data: Stats) => {
            setStats(data);
        });

        return () => {
            manager.terminate();
        };
    }, []);

    const handleStart = () => {
        managerRef.current?.start();
    };

    const handleStop = () => {
        managerRef.current?.stop();
    };

    return (
        <div className="app-container">
            <div className="left-panel">
                <ControlPanel onStart={handleStart} onStop={handleStop} />
                <TerminalComponent
                    id="terminal0"
                    title="Serial 0 (ttyS0)"
                    manager={managerRef.current!}
                    portNumber={0}
                />
                <TerminalComponent
                    id="terminal1"
                    title="Serial 1 (ttyS1)"
                    manager={managerRef.current!}
                    portNumber={1}
                />
            </div>
            <div className="right-panel">
                <StatsPanel stats={stats} />
            </div>
        </div>
    );
};

export default App;
