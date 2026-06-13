import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

export type UpdateProfileNameDTO = {
  userId: string;
  name: string;
};

export const updateProfileName = async ({ userId, name }: UpdateProfileNameDTO) => {
  const { error } = await supabase
    .from('profiles')
    .update({ name })
    .eq('id', userId);

  if (error) throw error;
};

type UseUpdateProfileNameOptions = {
  mutationConfig?: MutationConfig<typeof updateProfileName>;
};

export const useUpdateProfileName = ({ mutationConfig }: UseUpdateProfileNameOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: updateProfileName,
  });
};
