import { Activity, LayoutTemplate, Menu, Terminal as TerminalIcon, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileMenu } from "@/features/auth";
import { cn } from '@/lib/utils';
import { useAbility } from '@/hooks/use-ability';
import { useAuth } from "@/providers/auth";

const protectedLinks = [
  { label: 'Modules', href: '/modules', icon: LayoutTemplate, action: 'read', subject: 'Module' },
  { label: 'Module Editor', href: '/edit-module', icon: TerminalIcon, action: 'create', subject: 'Module' },
  { label: 'Terminal', href: '/admin-dashboard/terminal', icon: Activity, action: 'manage', subject: 'all' },
];

export function Navbar() {
  const { user, loading } = useAuth();
  const ability = useAbility();
  const location = useLocation();
  const isAuthenticated = !!user;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto px-4 sm:px-6">
        <div
          className={cn(
            "mt-3 rounded-2xl border border-border/50",
            "bg-background/70 backdrop-blur-xl",
            "shadow-lg shadow-black/10",
            "px-6 h-14 flex items-center justify-between",
            "transition-all duration-300"
          )}
        >
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center text-2xl hover:opacity-80 transition-opacity mr-6"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            <img src="/rootcamp-logo.svg" alt="RootCamp" className="h-8 w-auto mr-3 dark:invert" />
            <span className="text-green-500 font-bold">root</span>
            <span className="text-foreground mx-[1px] font-bold">@</span>
            <span className="text-green-500 font-bold">camp</span>
          </Link>

          {/* Desktop Nav */}
          <nav className={cn("hidden lg:flex items-center gap-1 text-sm font-medium")}>
            {loading ? (
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16 rounded-md bg-muted/60" />
                <Skeleton className="h-8 w-20 rounded-md bg-muted/60" />
                <Skeleton className="h-8 w-24 rounded-md bg-muted/60" />
                <Skeleton className="h-8 w-16 rounded-md bg-muted/60" />
              </div>
            ) : isAuthenticated ? (
              protectedLinks.map((link) => {
                if (!ability.can(link.action as any, link.subject as any)) return null;
                const isActive = location.pathname === link.href;
                const Icon = link.icon;

                return (
                  <Link
                    key={link.label}
                    to={link.href}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-200",
                      isActive
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {link.label}
                  </Link>
                );
              })
            ) : (
              <>
                <Link className="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/">
                  Home
                </Link>
                <Link className="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/modules">
                  Modules
                </Link>
                <Link className="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/community">
                  Community
                </Link>
                <Link className="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/about">
                  About
                </Link>
              </>
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Desktop auth */}
            <div className="hidden lg:flex items-center">
              {loading ? (
                <Skeleton className="h-8 w-16 rounded-md bg-muted/60" />
              ) : isAuthenticated ? (
                <ProfileMenu />
              ) : (
                <Link to="/auth/login">
                  <Button
                    variant="default"
                    size="sm"
                    className="font-medium text-xs"
                  >
                    Login
                  </Button>
                </Link>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 rounded-2xl border border-border/50 bg-background/90 backdrop-blur-xl shadow-lg p-4 animate-in fade-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col gap-1 text-sm font-medium">
              {loading ? (
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-8 w-full rounded-md bg-muted/60" />
                  <Skeleton className="h-8 w-full rounded-md bg-muted/60" />
                  <Skeleton className="h-8 w-full rounded-md bg-muted/60" />
                </div>
              ) : isAuthenticated ? (
                protectedLinks.map((link) => {
                  if (!ability.can(link.action as any, link.subject as any)) return null;
                  const isActive = location.pathname === link.href;
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
                        isActive
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })
              ) : (
                <>
                  <Link onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/">Home</Link>
                  <Link onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/modules">Modules</Link>
                  <Link onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/community">Community</Link>
                  <Link onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all" to="/about">About</Link>
                </>
              )}
              <div className="mt-2 pt-2 border-t border-border/30">
                {loading ? (
                  <Skeleton className="h-8 w-full rounded-md bg-muted/60" />
                ) : isAuthenticated ? (
                  <ProfileMenu />
                ) : (
                  <Link to="/auth/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="default" size="sm" className="w-full font-medium text-xs">
                      Login
                    </Button>
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}