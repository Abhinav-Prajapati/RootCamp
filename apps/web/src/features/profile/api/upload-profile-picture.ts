import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { MutationConfig } from '@/lib/react-query';
import { apiClient } from '@/lib/api-client';

export type UploadProfilePictureDTO = {
  userId: string;
  file: File;
};

export const uploadProfilePicture = async ({ file }: UploadProfilePictureDTO) => {
  // Request presigned URL from backend
  const presignedRes = await (apiClient.api as any).storage['presigned-url'].$post({
    json: {
      filename: file.name,
      folder: 'profiles'
    }
  });

  if (!presignedRes.ok) {
    throw new Error('Failed to get presigned URL');
  }

  const { presignedUrl, publicUrl } = await presignedRes.json();

  // Upload directly to S3/Supabase Storage using presigned URL
  const uploadRes = await fetch(presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  });

  if (!uploadRes.ok) {
    throw new Error('Failed to upload file');
  }

  // Update profile with avatar URL
  const res = await apiClient.api.profile.$patch({
    json: { image: publicUrl }
  });

  if (!res.ok) {
    throw new Error('Failed to update profile image');
  }

  return publicUrl;
};

type UseUploadProfilePictureOptions = {
  mutationConfig?: MutationConfig<typeof uploadProfilePicture>;
};

export const useUploadProfilePicture = ({ mutationConfig }: UseUploadProfilePictureOptions = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      mutationConfig?.onSuccess?.(...args);
    },
    ...mutationConfig,
    mutationFn: uploadProfilePicture,
  });
};
