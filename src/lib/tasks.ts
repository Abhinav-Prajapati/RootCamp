/**
 * Task Interface
 * 
 * Represents an interactive learning task within a topic.
 * Tasks are verified through bash commands injected into the Linux emulator's serial terminal (ttyS1).
 * 
 * The verification process:
 * 1. User completes the task in the terminal
 * 2. System executes the verifyCommand
 * 3. Command outputs JSON with a @@GRADER@@ prefix to filter kernel noise
 * 4. Grader parses JSON to update task status
 * 
 * @property id - Unique identifier for the task
 * @property title - Display title shown in the UI
 * @property description - Instructions shown to the user
 * @property verifyCommand - Bash command that validates task completion (outputs @@GRADER@@{...})
 * @property status - Current task state (pending, passed, or failed)
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  verifyCommand: string;
  status: 'pending' | 'passed' | 'failed';
}