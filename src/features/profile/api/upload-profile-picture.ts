import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { supabase } from '@/lib/supabase';

export type UploadProfilePictureDTO = {
  userId: string;
  file: File;
};

export const uploadProfilePicture = async ({ userId, file }: UploadProfilePictureDTO) => {
  // Upload file to avatars bucket with userId as folder
  const fileName = `${userId}/${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, {
      upsert: true, // Overwrite if exists
    });

  if (uploadError) throw uploadError;

  // Get public URL
  const { data: publicUrlData } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);

  const avatarUrl = publicUrlData?.publicUrl;

  // Update profile with avatar URL
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId);

  if (updateError) throw updateError;

  return avatarUrl;
};

type UseUploadProfilePictureOptions = {
  mutationConfig?: MutationConfig<typeof uploadProfilePicture>;
};

export const useUploadProfilePicture = ({ mutationConfig }: UseUploadProfilePictureOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: uploadProfilePicture,
  });
};
