export interface Task {
  id: string;
  title: string;
  description: string;
  // The bash command injected into ttyS1. 
  // It must output JSON wrapped in a unique prefix so we can filter out kernel noise.
  verifyCommand: string;
  status: 'pending' | 'passed' | 'failed';
}

// Example definition
export const level1Tasks: Task[] = [
  {
    id: "create_alice",
    title: "Create User",
    description: "Create a new user named 'alice'.",
    verifyCommand: `id -u alice > /dev/null 2>&1 && echo '@@GRADER@@{"id":"create_alice","status":"passed"}' || echo '@@GRADER@@{"id":"create_alice","status":"failed"}'\n`,
    status: 'pending',
  }
];