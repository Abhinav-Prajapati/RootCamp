import { ChevronDown,LogOut, Shield, User, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Avatar, AvatarFallback,AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUserProfile } from '@/features/profile/api';
import { useAuth } from '@/providers/auth';

export const ProfileMenu = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const { data: profile } = useUserProfile({ userId: user?.id || '' });

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/auth/login');
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  const displayName = profile?.name || user?.name || user?.email?.split('@')[0] || 'User';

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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2 py-1.5 h-auto hover:bg-background/50 focus-visible:ring-0">
          <Avatar className="h-8 w-8 border border-primary/20">
            <AvatarImage src={profile?.image || ''} alt={displayName} />
            <AvatarFallback className="bg-background/50">
              <User className="w-4 h-4 text-primary" />
            </AvatarFallback>
          </Avatar>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium tracking-wide">
              {displayName}
            </span>
            <ChevronDown className="w-4 h-4 opacity-70" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer">
          <UserCircle className="size-4 mr-2" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
          <LogOut className="size-4 mr-2" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};