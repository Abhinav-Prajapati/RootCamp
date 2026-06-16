import type { Module, Topic as DbTopic, Task as DbTask } from '@rootcamp/db';

export type Task = Omit<DbTask, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

export type Topic = Omit<DbTopic, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
  tasks?: Task[];
};

export type ModuleData = Omit<Module, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
  topics?: Topic[];
};

export type UserProgress = {
  userId: string;
  taskId: string;
  status: 'passed' | 'failed';
};

export type CourseExportData = {
  version: string;
  exportedAt: string;
  modules: ModuleData[];
};