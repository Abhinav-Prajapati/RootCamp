import type { Database } from '@/types/database.types';

export type Task = Database['public']['Tables']['tasks']['Row'];

export type Topic = Database['public']['Tables']['topics']['Row'] & {
  tasks?: Task[];
};

export type ModuleData = Database['public']['Tables']['modules']['Row'] & {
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