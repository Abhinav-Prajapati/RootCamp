import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient } from '@/lib/api-client';

export const useCompleteTopic = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ topicId }: { topicId: string }) => {
      const res = await apiClient.api.progress.topic[':topicId'].complete.$post({
        param: { topicId },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error((data as any).message || 'Failed to complete topic');
      }

      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['topicProgress'] });
      queryClient.invalidateQueries({ queryKey: ['userProgress'] });
      queryClient.invalidateQueries({ queryKey: ['module'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error) => {
      console.error('Error completing topic:', error);
    },
  });
};
