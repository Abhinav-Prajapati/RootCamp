// Database-aligned Types

export interface Task {
  id: string;
  topic_id: string;
  title: string;
  description: string;
  verify_command: string;
  created_at?: string;
  updated_at?: string;
}

export interface Topic {
  id: string;
  module_id: string;
  title: string;
  content: string;
  order_index: number;
  created_by?: string;
  updated_by?: string;
  created_at?: string;
  updated_at?: string;
  // Relationship
  tasks?: Task[];
}

export interface ModuleData {
  id: string;
  slug: string;
  title: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  type?: 'GUIDED' | 'CHALLENGE';
  tags?: string[];
  category?: string;
  xp_reward?: number;
  is_published?: boolean;
  created_by?: string;
  updated_by?: string;
  created_at?: string;
  updated_at?: string;
  // Relationship
  topics?: Topic[]; 
}

export interface UserProgress {
  id: string;
  user_id: string;
  task_id: string;
  status: 'passed' | 'failed';
  completed_at?: string;
}