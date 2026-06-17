import type { Module, Topic, Task, User, TaskProgress } from './index';

export type AppSubjects =
  | 'Module' | (Module & { kind: 'Module' })
  | 'Topic'  | (Topic  & { kind: 'Topic' })
  | 'Task'   | (Task   & { kind: 'Task' })
  | 'User'   | (User   & { kind: 'User' })
  | 'TaskProgress' | (TaskProgress & { kind: 'TaskProgress' })
  | 'all';
