import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { LabTaskItem } from '../lab-task-item';
import { AccordionRoot } from '@/components/ui/accordion';

beforeAll(() => {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

const mockTask = {
  id: 'task_1',
  title: 'Find the secret',
  description: 'Search the directory for the flag.',
  is_ctf: true,
  ctf_flag: 'ROOT{test_flag}',
  xp: 10,
  status: 'pending',
  cleanup_script: null,
};

const mockToaster = {
  create: vi.fn()
};

const defaultProps = {
  taskContext: {
    isPassed: false,
    isFailed: false,
    allTasksPassed: false,
    hasNextTopic: false,
    isLastTask: false,
  },
  runSetup: vi.fn(),
  runTest: vi.fn(),
  runCleanup: vi.fn(),
  updateTaskStatus: vi.fn(),
  setActiveTopicIndex: vi.fn(),
  toaster: mockToaster,
};

describe('LabTaskItem - CTF Mode', () => {
  it('renders a flag input and submit button when is_ctf is true', () => {
    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem task={mockTask} {...defaultProps} />
      </AccordionRoot>
    );

    // Accordion should be open and render the CTF label/input
    expect(screen.getByText('Submit Flag')).toBeInTheDocument();
    expect(screen.getByTestId('flag-input')).toBeInTheDocument();
    expect(screen.getByTestId('flag-submit')).toBeInTheDocument();
  });

  it('calls updateTaskStatus and dispatches event when the correct flag is submitted', () => {
    const updateTaskStatus = vi.fn();
    const dispatchEventSpy = vi.spyOn(window, 'dispatchEvent');

    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem
          task={mockTask}
          {...defaultProps}
          updateTaskStatus={updateTaskStatus}
        />
      </AccordionRoot>
    );

    const input = screen.getByTestId('flag-input');
    const submitBtn = screen.getByTestId('flag-submit');

    fireEvent.change(input, { target: { value: 'ROOT{test_flag}' } });
    fireEvent.click(submitBtn);

    expect(updateTaskStatus).toHaveBeenCalledWith('task_1', 'passed');
    
    // Check if CustomEvent was dispatched
    expect(dispatchEventSpy).toHaveBeenCalled();
    const dispatchedEvent = dispatchEventSpy.mock.calls[0][0] as CustomEvent;
    expect(dispatchedEvent.type).toBe('taskCompleted');
    expect(dispatchedEvent.detail).toEqual({ taskId: 'task_1', xp: 10 });
    
    dispatchEventSpy.mockRestore();
  });

  it('shows an error toast when the incorrect flag is submitted', () => {
    const updateTaskStatus = vi.fn();

    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem
          task={mockTask}
          {...defaultProps}
          updateTaskStatus={updateTaskStatus}
        />
      </AccordionRoot>
    );

    const input = screen.getByTestId('flag-input');
    const submitBtn = screen.getByTestId('flag-submit');

    fireEvent.change(input, { target: { value: 'WRONG_FLAG' } });
    fireEvent.click(submitBtn);

    expect(updateTaskStatus).not.toHaveBeenCalled();
    expect(mockToaster.create).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Incorrect Flag'
    }));
  });
});

describe('LabTaskItem - Cleanup on CTF pass', () => {
  it('calls runCleanup when correct flag is submitted and task has cleanup_script', () => {
    const runCleanup = vi.fn();
    const taskWithCleanup = { ...mockTask, cleanup_script: 'rm -rf /tmp/ctf' };

    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem
          task={taskWithCleanup}
          {...defaultProps}
          runCleanup={runCleanup}
        />
      </AccordionRoot>
    );

    fireEvent.change(screen.getByTestId('flag-input'), { target: { value: 'ROOT{test_flag}' } });
    fireEvent.click(screen.getByTestId('flag-submit'));

    expect(runCleanup).toHaveBeenCalledWith(taskWithCleanup);
  });

  it('does NOT call runCleanup when correct flag is submitted but task has no cleanup_script', () => {
    const runCleanup = vi.fn();
    const taskNoCleanup = { ...mockTask, cleanup_script: null };

    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem
          task={taskNoCleanup}
          {...defaultProps}
          runCleanup={runCleanup}
        />
      </AccordionRoot>
    );

    fireEvent.change(screen.getByTestId('flag-input'), { target: { value: 'ROOT{test_flag}' } });
    fireEvent.click(screen.getByTestId('flag-submit'));

    expect(runCleanup).not.toHaveBeenCalled();
  });

  it('does NOT call runCleanup when an incorrect flag is submitted', () => {
    const runCleanup = vi.fn();
    const taskWithCleanup = { ...mockTask, cleanup_script: 'rm -rf /tmp/ctf' };

    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem
          task={taskWithCleanup}
          {...defaultProps}
          runCleanup={runCleanup}
        />
      </AccordionRoot>
    );

    fireEvent.change(screen.getByTestId('flag-input'), { target: { value: 'WRONG_FLAG' } });
    fireEvent.click(screen.getByTestId('flag-submit'));

    expect(runCleanup).not.toHaveBeenCalled();
  });
});

