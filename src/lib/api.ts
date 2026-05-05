import { supabase } from './supabase';
import type { ModuleData, Topic, Task } from './types';

// ==========================================
// MODULES API
// ==========================================

export async function fetchAllModules(): Promise<ModuleData[]> {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(*, tasks(*))')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((mod: any) => ({
    ...mod,
    topics: (mod.topics || []).sort((a: any, b: any) => a.order_index - b.order_index)
  }));
}

export async function fetchPublishedModules() {
  const { data, error } = await supabase
    .from('modules')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function fetchModuleBySlug(slug: string) {
  // 1. Fetch Module
  const { data: modData, error: moduleError } = await supabase
    .from('modules')
    .select('*')
    .eq('slug', slug)
    .single();
    
  if (moduleError || !modData) throw new Error("Module not found");
  
  // 2. Fetch Topics & Tasks
  const { data: topicsData, error: topicsError } = await supabase
    .from('topics')
    .select('*, tasks(*)')
    .eq('module_id', modData.id)
    .order('order_index', { ascending: true });
    
  if (topicsError) throw topicsError;

  return { modData, topicsData };
}

// ==========================================
// ADMIN MUTATIONS
// ==========================================

export async function createDraftModule(userId: string) {
  const newId = `mod_${Date.now()}`;
  const slug = `new-module-${Date.now()}`;
  
  const { data, error } = await supabase
    .from('modules')
    .insert({
      id: newId,
      slug: slug,
      title: "New Unnamed Mission",
      difficulty: "Easy",
      type: "GUIDED",
      created_by: userId
    })
    .select('*, topics(*, tasks(*))')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteModule(id: string) {
  const { error } = await supabase.from('modules').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteTopic(id: string) {
  const { error } = await supabase.from('topics').delete().eq('id', id);
  if (error) throw error;
}

export async function saveModuleFull(mod: ModuleData, userId?: string) {
  // 1. Upsert Module
  const { error: modError } = await supabase.from('modules').upsert({
    id: mod.id,
    slug: mod.slug,
    title: mod.title,
    difficulty: mod.difficulty,
    type: mod.type,
    category: mod.category,
    tags: mod.tags,
    xp_reward: mod.xp_reward,
    is_published: mod.is_published,
    updated_by: userId
  });
  if (modError) throw modError;

  // 2. Upsert Topics and Tasks
  if (mod.topics) {
    for (let i = 0; i < mod.topics.length; i++) {
      const topic = mod.topics[i];
      const { error: topicError } = await supabase.from('topics').upsert({
        id: topic.id,
        module_id: mod.id,
        title: topic.title,
        content: topic.content,
        order_index: i,
        updated_by: userId
      });
      if (topicError) throw topicError;

      if (topic.tasks && topic.tasks.length > 0) {
        const task = topic.tasks[0];
        const { error: taskError } = await supabase.from('tasks').upsert({
          id: task.id,
          topic_id: topic.id,
          title: task.title,
          description: task.description,
          verify_command: task.verify_command
        });
        if (taskError) throw taskError;
      }
    }
  }
}

// ==========================================
// USER PROGRESS API
// ==========================================

export async function fetchUserProgress(userId: string) {
  const { data, error } = await supabase
    .from('user_progress')
    .select('task_id, status')
    .eq('user_id', userId);
    
  if (error) throw error;
  
  const userProgress: Record<string, 'passed' | 'failed'> = {};
  if (data) {
    data.forEach(p => {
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
