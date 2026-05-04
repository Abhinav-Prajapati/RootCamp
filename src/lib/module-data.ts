import { type ModuleData } from './types';

export const modulesData: Record<string, ModuleData> = {
  "intro-to-linux": {
    id: "mod_1",
    slug: "intro-to-linux",
    title: "Introduction to Linux",
    topics: [
      {
        id: "topic_1",
        title: "Who Am I?",
        explanation: "In Linux, everything is attached to a user. You can find out your current user context using the `whoami` command. This is crucial for understanding your permissions.",
        example: "$ whoami\nroot",
        task: {
          id: "task_whoami",
          title: "Run whoami",
          description: "Execute the whoami command and pipe it to a file named 'identity.txt'.",
          verifyCommand: `grep -q "root" identity.txt > /dev/null 2>&1 && echo '@@GRADER@@{"id":"task_whoami","status":"passed"}' || echo '@@GRADER@@{"id":"task_whoami","status":"failed"}'\n`,
          status: "pending"
        }
      },
      {
        id: "topic_2",
        title: "User Management",
        explanation: "System administrators frequently need to create new users. While heavy Linux distributions use `useradd`, minimal systems (like the one powering this terminal) use `adduser`. We'll use the `-D` flag to create the user without a password prompt.",
        example: "$ adduser -D newuser",
        task: {
          id: "create_alice",
          title: "Create User Alice",
          description: "Create a new user named 'alice' without a password using the adduser command.",
          verifyCommand: `id -u alice > /dev/null 2>&1 && echo '@@GRADER@@{"id":"create_alice","status":"passed"}' || echo '@@GRADER@@{"id":"create_alice","status":"failed"}'\n`,
          status: "pending"
        }
      }
    ]
  }
};