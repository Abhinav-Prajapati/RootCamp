import { describe, expect, it, vi } from 'vitest';

import type { GraderResult } from '../headless-grader';

import { handleGraderResult } from '../handle-grader-result';

function makeTask(overrides = {}) {
  return {
    id: 'task-1',
    title: 'Test Task',
    description: '',
    topicId: 'topic-1',
    hasSetup: false,
    setupScript: null,
    cleanupScript: null,
    verifyCommand: null,
    solution: null,
    hints: [],
    xp: 10,
    status: 'pending' as const,
    createdAt: '',
    updatedAt: '',
    orderIndex: 0,
    isCtf: false,
    ctfFlag: null,
    ...overrides,
  };
}

function makeDeps(tasks = [makeTask()]) {
  return {
    updateTaskStatus: vi.fn(),
    runCleanup: vi.fn(),
    getTasks: () => tasks,
  };
}

describe('handleGraderResult', () => {
  it('always calls updateTaskStatus with the result id and status', () => {
    const deps = makeDeps();
    const result: GraderResult = { id: 'task-1', status: 'passed' };

    handleGraderResult(result, deps);

    expect(deps.updateTaskStatus).toHaveBeenCalledWith('task-1', 'passed');
  });

  it('calls updateTaskStatus for failed results too', () => {
    const deps = makeDeps();
    const result: GraderResult = { id: 'task-1', status: 'failed' };

    handleGraderResult(result, deps);

    expect(deps.updateTaskStatus).toHaveBeenCalledWith('task-1', 'failed');
  });

  it('runs cleanup when task passes and has a cleanupScript', () => {
    const taskWithCleanup = makeTask({ cleanupScript: 'rm -rf /tmp/lab' });
    const deps = makeDeps([taskWithCleanup]);
    const result: GraderResult = { id: 'task-1', status: 'passed' };

    handleGraderResult(result, deps);

    expect(deps.runCleanup).toHaveBeenCalledWith(taskWithCleanup);
  });

  it('does NOT run cleanup when task passes but has no cleanupScript', () => {
    const taskNoCleanup = makeTask({ cleanupScript: null });
    const deps = makeDeps([taskNoCleanup]);
    const result: GraderResult = { id: 'task-1', status: 'passed' };

    handleGraderResult(result, deps);

    expect(deps.runCleanup).not.toHaveBeenCalled();
  });

  it('does NOT run cleanup when task fails', () => {
    const taskWithCleanup = makeTask({ cleanupScript: 'rm -rf /tmp/lab' });
    const deps = makeDeps([taskWithCleanup]);
    const result: GraderResult = { id: 'task-1', status: 'failed' };

    handleGraderResult(result, deps);

    expect(deps.runCleanup).not.toHaveBeenCalled();
  });

  it('does NOT run cleanup when the passed task is not found in the task list', () => {
    const deps = makeDeps([makeTask({ id: 'other-task' })]);
    const result: GraderResult = { id: 'task-1', status: 'passed' };

    handleGraderResult(result, deps);

    expect(deps.updateTaskStatus).toHaveBeenCalledWith('task-1', 'passed');
    expect(deps.runCleanup).not.toHaveBeenCalled();
  });

  it('finds the correct task among multiple tasks', () => {
    const task1 = makeTask({ id: 'task-1', cleanupScript: null });
    const task2 = makeTask({ id: 'task-2', cleanupScript: 'cleanup.sh' });
    const task3 = makeTask({ id: 'task-3', cleanupScript: 'other.sh' });
    const deps = makeDeps([task1, task2, task3]);

    const result: GraderResult = { id: 'task-2', status: 'passed' };
    handleGraderResult(result, deps);

    expect(deps.runCleanup).toHaveBeenCalledWith(task2);
  });
});
