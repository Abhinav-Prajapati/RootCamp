import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, ChevronDown, Shield, Settings } from 'lucide-react';

export function ProfileMenu() {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // If there's no user, show a simple button linking to the Auth page
  if (!user) {
    return (
      <Button
        onClick={() => navigate('/auth')}
        variant="neonOutline"
        className="h-9 border-blue-500/20 bg-blue-500/5 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500/40 gap-2 px-4"
      >
        <Shield className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wider">Login</span>
      </Button>
    );
  }

  // If user is logged in, show their profile dropdown
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="neonOutline" className="h-9 border-blue-500/20 bg-blue-500/5 text-gray-300 hover:bg-blue-500/10 hover:border-blue-500/40 gap-2 px-3">
          <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center">
            <User className="w-3 h-3 text-blue-400" />
          </div>
          <span className="text-xs font-medium uppercase tracking-wider">
            {user.email?.split('@')[0]}
          </span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 bg-[#0a0f1c] border-blue-500/20 text-gray-300 p-2">
        <DropdownMenuLabel className="font-mono text-xs text-blue-400 truncate">
          {user.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-blue-500/20" />
        
        {role === 'admin' && (
          <DropdownMenuItem
            onClick={() => navigate('/admin-dashboard')}
            className="cursor-pointer hover:bg-blue-500/10 hover:text-blue-400 transition-colors rounded-md mt-1"
          >
            <Settings className="w-4 h-4 mr-2" />
            Admin Dashboard
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer hover:bg-red-500/10 hover:text-red-400 transition-colors rounded-md mt-1"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}