import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth';

export const useCompleteTopic = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ topicId }: { topicId: string }) => {
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase.rpc('complete_topic', {
        p_user_id: user.id,
        p_topic_id: topicId,
      });

      if (error) {
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      // Invalidate relevant queries to fetch fresh progress and user XP
      queryClient.invalidateQueries({ queryKey: ['topicProgress'] });
      queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      queryClient.invalidateQueries({ queryKey: ['module'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },
    onError: (error) => {
      console.error('Error completing topic:', error);
    },
  });
};
