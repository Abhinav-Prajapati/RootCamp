import { useState, useRef } from 'react';
import { Portal } from '@ark-ui/react/portal';
import {
  DialogRoot,
  DialogTrigger,
  DialogBackdrop,
  DialogPositioner,
  DialogContent,
  DialogTitle,
  DialogCloseTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Upload, Edit2 } from 'lucide-react';
import { useUpdateProfileName } from '../api/update-profile-name';
import { useUploadProfilePicture } from '../api/upload-profile-picture';
import type { UserProfile } from '../types';

interface EditProfileModalProps {
  profile: UserProfile | null;
  onSuccess?: () => void;
}

export const EditProfileModal = ({ profile, onSuccess }: EditProfileModalProps) => {
  const [name, setName] = useState(profile?.name || '');
  const selectedFile = useRef<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(profile?.avatar_url || '');
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateNameMutation = useUpdateProfileName();
  const uploadPictureMutation = useUploadProfilePicture();

  const isLoading = updateNameMutation.isPending || uploadPictureMutation.isPending;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      selectedFile.current = file;
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSave = async () => {
    if (!profile?.id) return;

    try {
      if (name !== profile.name) {
        await updateNameMutation.mutateAsync({
          userId: profile.id,
          name,
        });
      }

      if (selectedFile.current) {
        await uploadPictureMutation.mutateAsync({
          userId: profile.id,
          file: selectedFile.current,
        });
      }

      onSuccess?.();
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  return (
    <DialogRoot open={isOpen} onOpenChange={(details) => setIsOpen(details.open)}>
      <DialogTrigger asChild>
        <button type="button" className="absolute bottom-0 right-0 w-8 h-8 rounded-full border border-primary bg-background flex items-center justify-center text-primary hover:bg-primary hover:text-background transition-colors cursor-pointer z-20">
          <Edit2 className="w-4 h-4" />
        </button>
      </DialogTrigger>
      <Portal>
        <DialogBackdrop className="fixed inset-0" />
        <DialogPositioner>
          <DialogContent>
            <DialogTitle className="text-lg font-orbitron font-bold text-primary mb-6 [text-shadow:_none] drop-shadow-none">
              Edit Profile
            </DialogTitle>

            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4">
                <div className="relative w-36 h-36 rounded-full border border-primary/30 flex items-center justify-center bg-background/50 overflow-hidden">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-foreground/40">No image</span>
                  )}
                </div>
                <input
                  aria-label="Profile Picture Upload"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-2">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="secondary"
                    className="gap-3"
                    disabled={isLoading}
                  >
                    <Upload className="w-4 h-4 mr-1" />
                    Change Avatar
                  </Button>
                  <span className="text-xs font-medium text-foreground/60">
                    Max image size allowed is 2 MB
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="edit-profile-name" className="text-xs font-bold text-primary/70 uppercase tracking-widest mb-2 block">
                  Display Name
                </label>
                <Input
                  id="edit-profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="bg-background/50 border-primary/30 rounded-none focus-visible:ring-primary/50"
                  disabled={isLoading}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-[80%] mx-auto mt-4 pt-4 border-t border-primary/20">
                {/* Removed DialogCloseTrigger here to prevent Ark UI from hijacking the flex layout. 
                  We handle the closure manually via setIsOpen(false).
                */}
                <Button
                  variant="destructive"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 w-full tracking-wider"
                  disabled={isLoading}
                >
                  Cancel
                </Button>

                <Button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="flex-1 w-full gap-2 tracking-wider"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-1" />
                      Saving...
                    </>
                  ) : (
                    'Save'
                  )}
                </Button>
              </div>
            </div>
            {/* Keeping the invisible DialogCloseTrigger for accessibility/escape key mapping */}
            <DialogCloseTrigger className="hidden" />
          </DialogContent>
        </DialogPositioner>
      </Portal>
    </DialogRoot>
  );
};