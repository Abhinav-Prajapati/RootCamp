import { supabase } from './supabase';
import type { ModuleData } from './types';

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
  const { data: modData, error: moduleError } = await supabase
    .from('modules')
    .select('*')
    .eq('slug', slug)
    .single();

  if (moduleError || !modData) throw new Error("Module not found");

  const { data: topicsData, error: topicsError } = await supabase
    .from('topics')
    .select('*, tasks(*)')
    .eq('module_id', modData.id)
    .order('order_index', { ascending: true });

  if (topicsError) throw topicsError;

  return { modData, topicsData };
}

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

  const { data: existingTopics, error: fetchError } = await supabase
    .from('topics')
    .select('id, tasks(id)')
    .eq('module_id', mod.id);

  if (fetchError) throw fetchError;

  const existingTopicIds = existingTopics?.map(t => t.id) || [];
  const existingTaskIds = existingTopics?.flatMap(t => t.tasks.map(tsk => tsk.id)) || [];

  const incomingTopicIds = mod.topics?.map(t => t.id) || [];
  const incomingTaskIds = mod.topics?.flatMap(t => t.tasks?.map(tsk => tsk.id) || []) || [];

  const topicsToDelete = existingTopicIds.filter(id => !incomingTopicIds.includes(id));
  const tasksToDelete = existingTaskIds.filter(id => !incomingTaskIds.includes(id));

  if (tasksToDelete.length > 0) {
    const { error: delTasksError } = await supabase.from('tasks').delete().in('id', tasksToDelete);
    if (delTasksError) throw delTasksError;
  }

  if (topicsToDelete.length > 0) {
    const { error: delTopicsError } = await supabase.from('topics').delete().in('id', topicsToDelete);
    if (delTopicsError) throw delTopicsError;
  }

  if (mod.topics && mod.topics.length > 0) {
    const topicsToUpsert = mod.topics.map((topic, index) => ({
      id: topic.id,
      module_id: mod.id,
      title: topic.title,
      content: topic.content,
      order_index: index,
      updated_by: userId
    }));

    const { error: topicsUpsertError } = await supabase.from('topics').upsert(topicsToUpsert);
    if (topicsUpsertError) throw topicsUpsertError;

    const tasksToUpsert = mod.topics.flatMap((topic) =>
      (topic.tasks || []).map((task, index) => ({
        id: task.id,
        topic_id: topic.id,
        title: task.title,
        description: task.description,
        verify_command: task.verify_command,
        setup_script: task.setup_script,
        cleanup_script: task.cleanup_script,
        has_setup: task.has_setup,
        order_index: index
      }))
    );

    if (tasksToUpsert.length > 0) {
      const { error: tasksUpsertError } = await supabase.from('tasks').upsert(tasksToUpsert);
      if (tasksUpsertError) throw tasksUpsertError;
    }
  }
}

export async function deleteTask(id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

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
