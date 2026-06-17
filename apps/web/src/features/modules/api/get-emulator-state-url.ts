import { supabase } from '@/lib/storage-client';

/**
 * Gets the public URL for the default emulator state file from Supabase.
 * Currently, the entire application uses a single state file.
 */
export const getEmulatorStateUrl = () => {
  const { data } = supabase.storage
    .from('linux-state')
    .getPublicUrl('emulator-state-1781173641565.bin.zst');

  return data.publicUrl;
};
