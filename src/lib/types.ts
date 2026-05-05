export interface Task {
  id: string;
  title: string;
  description: string;
  verifyCommand: string;
  status: 'pending' | 'passed' | 'failed';
}

export interface Topic {
  id: string;
  title: string;
  content: string;
  task: Task;
}

export interface ModuleData {
  id: string;
  slug: string;
  title: string;
  topics: Topic[];
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  type?: 'GUIDED' | 'CHALLENGE';
  tags?: string[];
  category?: string;
  xp?: string;
}