/**
 * @file useImageUpload.ts
 * @description Encapsulates the presigned-URL S3 upload flow for module images.
 * Returns a stable `upload` function and an `isUploading` flag.
 * The caller is responsible for providing an `onSuccess` callback to update
 * any state (e.g. `setMod`) after a successful upload.
 */

import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { apiClient } from '@/lib/api-client';
import { convertToWebP } from '@/lib/image-utils';

interface UseImageUploadOptions {
  folder: string;
  onSuccess: (publicUrl: string) => void;
}

export function useImageUpload({ folder, onSuccess }: UseImageUploadOptions) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);

      file = await convertToWebP(file);

      const presignedRes = await (apiClient.api as any).storage['presigned-url'].$post({
        json: { filename: file.name, folder },
      });

      if (!presignedRes.ok) {
        throw new Error('Failed to get presigned URL');
      }

      const { presignedUrl, publicUrl } = await presignedRes.json();

      const uploadRes = await fetch(presignedUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to upload image');
      }

      onSuccess(publicUrl);
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Image upload failed:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return { upload, isUploading, fileInputRef };
}
