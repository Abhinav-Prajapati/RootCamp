// src/pages/TerminalPage.tsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { LinuxEmulatorManager } from '@/emulator-manager';
import { V86Terminal } from '@/components/terminal/V86Terminal';
import { useTaskGrader } from '@/hooks/useTaskGrader';
import { type Task, level1Tasks } from '@/lib/tasks';
import { CheckCircle2, CircleDashed } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SidebarProps {
  tasks: Task[];
  onVerify: (task: Task) => void;
}

const TerminalSidebar = ({ tasks, onVerify }: SidebarProps) => {
  const { slug } = useParams();

  return (
    <div className="w-80 lg:w-96 bg-[#0a0f1c] border-r border-blue-500/20 flex flex-col h-full z-10 relative shrink-0">
      <div className="h-12 border-b border-blue-500/10 flex items-center px-4 gap-2 shrink-0 bg-black/20">
        <h1 className="text-sm font-bold text-blue-400 uppercase tracking-wider">
          {slug ? slug.replace('-', ' ') : 'Mission Dashboard'}
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {tasks.map(task => (
          <div key={task.id} className="bg-gray-900/50 border border-gray-800 rounded-lg p-4 transition-all">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 mt-0.5">
                {task.status === 'passed' ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                ) : task.status === 'failed' ? (
                  <CircleDashed className="w-4 h-4 text-red-500 shrink-0" />
                ) : (
                  <CircleDashed className="w-4 h-4 text-gray-500 shrink-0" />
                )}
                <span className={`text-sm font-semibold ${task.status === 'passed' ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
                  {task.title}
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-400 mb-4 pl-6 leading-relaxed">
              {task.description}
            </p>

            <div className="pl-6">
              <button
                onClick={() => onVerify(task)}
                disabled={task.status === 'passed'}
                className={`text-xs px-3 py-1.5 rounded font-medium transition-colors ${task.status === 'passed'
                  ? 'bg-green-500/10 text-green-500 cursor-not-allowed border border-green-500/20'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
              >
                {task.status === 'passed' ? 'Completed' : 'Verify Task'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- MAIN PAGE ---
export default function TerminalPage() {
  const [manager, setManager] = useState<LinuxEmulatorManager | null>(null);
  const [tasks, setTasks] = useState<Task[]>(level1Tasks);

  // 2. Update the status function to trigger confetti
  const updateTaskStatus = (id: string, status: Task['status']) => {
    setTasks(prevTasks => {
      // Find the task before we update it to check its current status
      const currentTask = prevTasks.find(t => t.id === id);

      // If it wasn't passed before, but it is passed now -> FIRE CONFETTI!
      if (currentTask?.status !== 'passed' && status === 'passed') {
        // Left confetti burst
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { x: 0.1, y: 0.5 },
          angle: 45,
          colors: ['#3b82f6', '#ef4444', '#eab308', '#d946ef']
        });

        // Right confetti burst
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { x: 0.9, y: 0.5 },
          angle: 135,
          colors: ['#3b82f6', '#ef4444', '#eab308', '#d946ef']
        });
      }

      // Return the updated task list
      return prevTasks.map(task =>
        task.id === id ? { ...task, status } : task
      );
    });
  };

  const { runTest } = useTaskGrader(manager, updateTaskStatus);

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
      <TerminalSidebar tasks={tasks} onVerify={runTest} />
      <V86Terminal manager={manager} title="Mission Terminal" port={0} />
    </div>
  );
}