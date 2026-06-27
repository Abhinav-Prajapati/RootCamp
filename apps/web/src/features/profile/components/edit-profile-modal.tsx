import { Edit2,Loader2, Upload } from 'lucide-react';
import { useRef,useState } from 'react';
import { z } from 'zod';
import { toast } from 'sonner';

import { Avatar, AvatarFallback,AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import { useUpdateProfileName } from '../api/update-profile-name';
import { useUploadProfilePicture } from '../api/upload-profile-picture';
import type { UserProfile } from '../types';
import { convertToWebP } from '@/lib/image-utils';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name must be less than 50 characters'),
});

interface EditProfileModalProps {
  profile: UserProfile | null;
  onSuccess?: () => void;
}

export const EditProfileModal = ({ profile, onSuccess }: EditProfileModalProps) => {
  const [name, setName] = useState(profile?.name || '');
  const selectedFile = useRef<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(profile?.image || '');
  const [isOpen, setIsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateNameMutation = useUpdateProfileName();
  const uploadPictureMutation = useUploadProfilePicture();

  const isLoading = updateNameMutation.isPending || uploadPictureMutation.isPending;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const webpFile = await convertToWebP(file);
        selectedFile.current = webpFile;
        const url = URL.createObjectURL(webpFile);
        setPreviewUrl(url);
      } catch (err) {
        toast.error('Failed to process image');
        console.error(err);
      }
    }
  };

  const handleSave = async () => {
    if (!profile?.id) return;

    try {
      if (name !== profile.name) {
        profileSchema.parse({ name });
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
      toast.success('Profile updated successfully');
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error((error as any).errors[0].message);
      } else {
        toast.error('Failed to update profile');
      }
      console.error('Failed to update profile:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="icon" className="w-10 h-10 rounded-full border border-primary/20 bg-background hover:bg-primary/20 text-primary shadow-lg hover:scale-110 transition-transform cursor-pointer">
          <Edit2 className="w-5 h-5" />
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md bg-background/80 backdrop-blur-xl border-primary/20 shadow-2xl shadow-primary/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold mb-4">
            Edit Profile
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <Avatar className="w-36 h-36 border-2 border-primary/20 shadow-lg">
              <AvatarImage src={previewUrl} alt="Preview" className="object-cover" />
              <AvatarFallback className="bg-background">
                <span className="text-muted-foreground font-medium">No Image</span>
              </AvatarFallback>
            </Avatar>
            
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
                variant="outline"
                className="gap-2 border-primary/20"
                disabled={isLoading}
              >
                <Upload className="w-4 h-4" />
                Change Avatar
              </Button>
              <span className="text-sm font-medium text-muted-foreground">
                Max image size allowed is 2 MB
              </span>
            </div>
          </div>

          {/* Name Section */}
          <div className="space-y-2">
            <label htmlFor="edit-profile-name" className="text-sm font-medium text-muted-foreground">
              Display Name
            </label>
            <Input
              id="edit-profile-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-border">
          <DialogClose asChild>
            <Button
              variant="ghost"
              className="flex-1 w-full text-sm font-medium"
              disabled={isLoading}
            >
              Cancel
            </Button>
          </DialogClose>

          <Button
            onClick={handleSave}
            disabled={isLoading}
            className="flex-1 w-full gap-2 text-sm font-medium"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};