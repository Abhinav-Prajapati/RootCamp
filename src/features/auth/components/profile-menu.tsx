import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../api/auth-api';
import { useAuth } from '@/providers/auth';
import { Button } from '@/components/ui/button';
import {
  MenuRoot,
  MenuTrigger,
  MenuPositioner,
  MenuContent,
  MenuItem,
} from '@/components/ui/menu';
import { User, LogOut, Shield, UserCircle } from 'lucide-react';

export const ProfileMenu = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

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
      <MenuTrigger className="h-9 border-blue-500/20 bg-blue-500/5 text-gray-300 hover:bg-blue-500/10 hover:border-blue-500/40 gap-2 px-3">
        <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center">
          <User className="w-3 h-3 text-blue-400" />
        </div>
        <span className="text-xs font-medium uppercase tracking-wider">
          {user.email?.split('@')[0]}
        </span>
      </MenuTrigger>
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
            onClick={handleLogout}
          >
            <LogOut className="size-4 me-2.5" /> Logout
          </MenuItem>
        </MenuContent>
      </MenuPositioner>
    </MenuRoot>
  );
};