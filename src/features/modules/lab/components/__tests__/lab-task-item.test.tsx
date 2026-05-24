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
  status: 'pending'
};

const mockToaster = {
  create: vi.fn()
};

describe('LabTaskItem - CTF Mode', () => {
  it('renders a flag input and submit button when is_ctf is true', () => {
    render(
      <AccordionRoot value={['task_1']}>
        <LabTaskItem
          task={mockTask}
          isPassed={false}
          isFailed={false}
          allTasksPassed={false}
          hasNextTopic={false}
          isLastTask={false}
          runSetup={vi.fn()}
          runTest={vi.fn()}
          updateTaskStatus={vi.fn()}
          setActiveTopicIndex={vi.fn()}
          toaster={mockToaster}
        />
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
          isPassed={false}
          isFailed={false}
          allTasksPassed={false}
          hasNextTopic={false}
          isLastTask={false}
          runSetup={vi.fn()}
          runTest={vi.fn()}
          updateTaskStatus={updateTaskStatus}
          setActiveTopicIndex={vi.fn()}
          toaster={mockToaster}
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
          isPassed={false}
          isFailed={false}
          allTasksPassed={false}
          hasNextTopic={false}
          isLastTask={false}
          runSetup={vi.fn()}
          runTest={vi.fn()}
          updateTaskStatus={updateTaskStatus}
          setActiveTopicIndex={vi.fn()}
          toaster={mockToaster}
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
