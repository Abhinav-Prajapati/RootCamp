/**
 * Pure function that handles a grader result: updates task status and
 * runs cleanup when a task is passed. Extracted from InteractiveLab
 * so the logic is independently testable.
 */
import type { GraderResult } from './headless-grader';

import type { UITask } from '../modules/lab/hooks/useLabModuleData';

interface HandleGraderResultDeps {
  updateTaskStatus: (id: string, status: 'pending' | 'passed' | 'failed') => void;
  runCleanup: (task: UITask) => void;
  getTasks: () => UITask[];
}

export function handleGraderResult(
  result: GraderResult,
  deps: HandleGraderResultDeps,
) {
  deps.updateTaskStatus(result.id, result.status);

  if (result.status === 'passed') {
    const passedTask = deps.getTasks().find(t => t.id === result.id);
    if (passedTask?.cleanup_script) {
      deps.runCleanup(passedTask);
    }
  }
}
