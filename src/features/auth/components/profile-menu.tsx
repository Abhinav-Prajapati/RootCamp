import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../api/auth-api';
import { useAuth } from '@/providers/auth';
import { useUserProfile } from '@/features/profile/api';
import { Button } from '@/components/ui/button';
import {
  MenuRoot,
  MenuTrigger,
  MenuPositioner,
  MenuContent,
  MenuItem,
} from '@/components/ui/menu';
import { User, LogOut, Shield, UserCircle, ChevronDown } from 'lucide-react';

const handleLogout = async (logoutUser: () => Promise<void>) => {
  try {
    await logoutUser();
  } catch (error) {
    console.error("Failed to log out:", error);
  }
};

export const ProfileMenu = () => {
  const { user, logoutUser } = useAuth();
  const { data: profile } = useUserProfile({ userId: user?.id || '' });
  const navigate = useNavigate();

  const displayName = profile?.name || user?.email?.split('@')[0] || 'User';

  if (!user) {
    return (
      <Button
        onClick={() => navigate('/auth/login')}
        variant="secondary"
        className="h-9 border-blue-500/20 bg-blue-500/5 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500/40 gap-2 px-4"
      >
        <Shield className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wider">Login</span>
      </Button>
    );
  }

  return (
    <MenuRoot>
      <div className="h-9 gap-2 px-3 text-gray-300 flex items-center cursor-pointer rounded-none relative group">
        {/* Minimal Frame Background */}

        <MenuTrigger asChild>
          <Button shape="flat" className="gap-2 pl-3 pr-4 py-0.5">
            <div className="w-10 h-10 mx-2 flex items-center justify-center overflow-hidden shrink-0 rounded bg-background/50 border border-primary/20">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-blue-400" />
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wider">
                {displayName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </div>
          </Button>
        </MenuTrigger>
      </div>
      <MenuPositioner>
        <MenuContent>
          <MenuItem
            value="profile"
            onClick={() => navigate('/profile')}
          >
            <UserCircle className="size-4 me-2.5" /> Profile
          </MenuItem>
          <MenuItem
            value="logout"
            onClick={() => handleLogout(logoutUser)}
          >
            <LogOut className="size-4 me-2.5" /> Logout
          </MenuItem>
        </MenuContent>
      </MenuPositioner>
    </MenuRoot>
  );
};