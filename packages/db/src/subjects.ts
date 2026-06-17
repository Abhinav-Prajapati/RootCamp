import type { Module, Topic, Task, User } from './index';

export type AppSubjects =
  | (Module & { kind: 'Module' })
  | (Topic  & { kind: 'Topic' })
  | (Task   & { kind: 'Task' })
  | (User   & { kind: 'User' })
  | 'all';
