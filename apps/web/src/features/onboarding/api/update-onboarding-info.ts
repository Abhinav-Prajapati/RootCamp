import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export type UpdateOnboardingInfoDTO = {
  linuxExperience: 'none' | 'beginner' | 'intermediate' | 'advanced';
  primaryGoal: string;
};

export const updateOnboardingInfo = async (data: UpdateOnboardingInfoDTO) => {
  const res = await apiClient.api.profile.$patch({
    json: data,
  });

  if (!res.ok) {
    throw new Error('Failed to update onboarding info');
  }
};

type UseUpdateOnboardingInfoOptions = {
  mutationConfig?: MutationConfig<typeof updateOnboardingInfo>;
};

export const useUpdateOnboardingInfo = ({ mutationConfig }: UseUpdateOnboardingInfoOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: updateOnboardingInfo,
  });
};
