import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { MutationConfig } from '@/lib/react-query';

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
  return useMutation({
    mutationFn: updateProfileName,
    ...mutationConfig,
  });
};
