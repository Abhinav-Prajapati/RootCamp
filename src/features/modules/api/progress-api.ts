import { supabase } from '@/lib/supabase';

export async function fetchUserProgress(userId: string) {
  const { data, error } = await supabase
    .from('user_progress')
    .select('task_id, status')
    .eq('user_id', userId);

  if (error) throw error;

  const userProgress: Record<string, 'passed' | 'failed'> = {};
  if (data) {
    data.forEach((p: any) => {
      userProgress[p.task_id] = p.status as 'passed' | 'failed';
    });
  }
  return userProgress;
}

export async function saveUserProgress(userId: string, taskId: string, status: 'passed' | 'failed') {
  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      task_id: taskId,
      status: status
    }, { onConflict: 'user_id, task_id' });

  if (error) throw error;
}