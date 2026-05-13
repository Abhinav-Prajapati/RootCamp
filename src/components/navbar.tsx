import { Link, useLocation } from 'react-router-dom';
import { Terminal, ShieldAlert, LayoutTemplate, Activity } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { ProfileMenu } from "@/features/auth/components/profile-menu";
import { useAuth } from "@/lib/auth";
import { cn } from '@/lib/utils';

export function Navbar() {
  const { role } = useAuth();
  const location = useLocation();

  const navLinks = [
    { label: 'Modules', href: '/modules', icon: LayoutTemplate, adminOnly: false },
    { label: 'Admin Hub', href: '/admin-dashboard', icon: ShieldAlert, adminOnly: true },
    { label: 'Course Editor', href: '/admin-dashboard/courses', icon: Terminal, adminOnly: true },
    { label: 'Terminal', href: '/admin-dashboard/terminal', icon: Activity, adminOnly: true },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 mr-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/30">
            <Terminal className="h-5 w-5 text-blue-400" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">RootCamp</span>
        </Link>

        {/* Dynamic Navigation Links */}
        <nav className="flex-1 hidden md:flex items-center gap-2">
          {navLinks.map((link) => {
            if (link.adminOnly && role !== 'admin') return null;
            const isActive = location.pathname === link.href;
            const Icon = link.icon;

            return (
              <Link
                key={link.label}
                to={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-500/10 text-blue-400"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions (Theme & Profile) */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}