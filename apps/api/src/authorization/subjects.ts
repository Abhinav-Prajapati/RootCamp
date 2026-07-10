import type { Module, Topic, Task, User, TaskProgress, TopicProgress } from '@rootcamp/db'

export type AppSubjects =
  | 'Module' | (Module & { kind?: 'Module' })
  | 'Topic'  | (Topic  & { kind?: 'Topic' })
  | 'Task'   | (Task   & { kind?: 'Task' })
  | 'User'   | (User   & { kind?: 'User' })
  | 'TaskProgress' | (TaskProgress & { kind?: 'TaskProgress' })
  | 'TopicProgress' | (TopicProgress & { kind?: 'TopicProgress' })
  | 'all'
