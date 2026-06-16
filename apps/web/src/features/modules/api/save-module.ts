import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

import type { ModuleData } from '../types';
import { getModuleBySlugQueryOptions } from './get-module-by-slug';
import { getModulesQueryOptions } from './get-modules';
import { getPublishedModulesQueryOptions } from './get-published-modules';

export type SaveModuleDTO = {
  mod: ModuleData;
  userId?: string;
};

export const saveModuleFull = async ({ mod, userId }: SaveModuleDTO) => {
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
  const existingTaskIds = existingTopics?.flatMap(t => t.tasks.map((tsk: any) => tsk.id)) || [];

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
      add_terminal_by_default: topic.add_terminal_by_default ?? false,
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
        is_ctf: task.is_ctf,
        ctf_flag: task.ctf_flag,
        xp: task.xp,
        order_index: index
      }))
    );

    if (tasksToUpsert.length > 0) {
      const { error: tasksUpsertError } = await supabase.from('tasks').upsert(tasksToUpsert);
      if (tasksUpsertError) throw tasksUpsertError;
    }
  }
};

type UseSaveModuleOptions = {
  mutationConfig?: MutationConfig<typeof saveModuleFull>;
};

export const useSaveModule = ({ mutationConfig }: UseSaveModuleOptions = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig || {};

  return useMutation({
    mutationFn: saveModuleFull,
    onSuccess: (...args) => {
      // args array is [data, variables, context]
      const variables = args[1];

      // Keep everything in sync globally
      queryClient.invalidateQueries({ queryKey: getModulesQueryOptions().queryKey });
      queryClient.invalidateQueries({ queryKey: getPublishedModulesQueryOptions().queryKey });
      queryClient.invalidateQueries({ queryKey: getModuleBySlugQueryOptions(variables.mod.slug).queryKey });

      onSuccess?.(...args);
    },
    ...restConfig,
  });
};