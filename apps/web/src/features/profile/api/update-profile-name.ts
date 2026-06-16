import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export type UpdateProfileNameDTO = {
  userId: string;
  name: string;
};

export const updateProfileName = async ({ name }: UpdateProfileNameDTO) => {
  const res = await apiClient.api.profile.$patch({
    json: { name },
  });

  if (!res.ok) {
    throw new Error('Failed to update profile name');
  }
};

type UseUpdateProfileNameOptions = {
  mutationConfig?: MutationConfig<typeof updateProfileName>;
};

export const useUpdateProfileName = ({ mutationConfig }: UseUpdateProfileNameOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: updateProfileName,
  });
};
