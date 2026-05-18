import { Link, useLocation } from 'react-router-dom';
import { Terminal as TerminalIcon, LayoutTemplate, Activity, Zap, User } from 'lucide-react';
import { ProfileMenu } from "@/features/auth";
import { useAuth } from "@/providers/auth";
import { Frame } from "@/components/ui/frame";
import { Button } from "@/components/ui/button";
import { cn } from '@/lib/utils';
import { twMerge } from 'tailwind-merge';
import {
  NAVBAR_LEFT_WING_PATHS,
  NAVBAR_CENTER_PATHS,
  NAVBAR_RIGHT_ACTION_PATHS,
  NAVBAR_FAR_RIGHT_PATHS
} from '@/components/ui/navbar-paths';

export function Navbar() {
  const { role, user } = useAuth();
  const location = useLocation();
  const isAuthenticated = !!user;

  const protectedLinks = [
    { label: 'Modules', href: '/modules', icon: LayoutTemplate, adminOnly: false },
    { label: 'Profile', href: '/profile', icon: User, adminOnly: false },
    { label: 'Course Editor', href: '/admin-dashboard/courses', icon: TerminalIcon, adminOnly: true },
    { label: 'Terminal', href: '/admin-dashboard/terminal', icon: Activity, adminOnly: true },
  ];

  return (
    <header className="h-18 mt-2 mx-2 lg:-mt-px lg:-mx-px flex fixed top-0 inset-x-0 z-50">

      {/* Left Decorative Frame */}
      <div
        className={twMerge([
          "size-full relative -mr-[11px] hidden lg:block",
          "[--color-frame-1-stroke:var(--color-primary)]/90",
          "[--color-frame-1-fill:var(--color-primary)]/8",
          "[--color-frame-2-stroke:var(--color-primary)]/23",
          "[--color-frame-2-fill:transparent]",
        ])}
      >
        <Frame
          className="drop-shadow-2xl drop-shadow-primary"
          paths={NAVBAR_LEFT_WING_PATHS}
        />
      </div>

      {/* Center Main Frame (Logo + Links) */}
      <div className="flex lg:container h-full relative flex-none w-full">
        <div
          className={twMerge([
            "flex-none h-full px-8 lg:px-14 relative w-full lg:w-auto",
            "[--color-frame-1-stroke:var(--color-primary)]",
            "[--color-frame-1-fill:var(--color-primary)]/20",
            "[--color-frame-2-stroke:var(--color-primary)]/57",
            "[--color-frame-2-fill:transparent]",
            "[--color-frame-3-stroke:var(--color-primary)]/23",
            "[--color-frame-3-fill:transparent]",
          ])}
        >
          <Frame
            enableBackdropBlur
            className="drop-shadow-2xl drop-shadow-primary/40"
            paths={NAVBAR_CENTER_PATHS}
          />
          <div className="flex items-center mt-4.5 relative">

            {/* Logo */}
            {isAuthenticated ? (
              <Link to="/" className="flex items-center gap-2 me-10 lg:me-16">
                <TerminalIcon className="h-5 w-5 text-primary drop-shadow-primary" />
                <span className="font-bold text-shadow-lg text-shadow-primary tracking-widest uppercase">
                  RootCamp
                </span>
              </Link>
            ) : (
              <Link
                to="/"
                className="me-12 flex items-center gap-2 font-bold tracking-widest text-shadow-lg text-shadow-primary uppercase"
              >
                <TerminalIcon className="size-5 text-primary drop-shadow-primary" />
                <span>ROOT</span><span>@</span><span>CAMP</span>
              </Link>
            )}

            {/* Nav Links */}
            <nav className={cn("hidden lg:flex font-medium", isAuthenticated ? "gap-6" : "gap-8 text-sm [&>a]:transition-all")}>
              {isAuthenticated ? (
                protectedLinks.map((link) => {
                  if (link.adminOnly && role !== 'admin') return null;
                  const isActive = location.pathname === link.href;
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.label}
                      to={link.href}
                      className={cn(
                        "flex items-center gap-1.5 transition-all duration-300",
                        isActive
                          ? "text-primary text-shadow-lg text-shadow-primary"
                          : "text-foreground/70 hover:text-foreground hover:text-shadow-lg hover:text-shadow-primary/50"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {link.label}
                    </Link>
                  );
                })
              ) : (
                <>
                  <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/">
                    Home
                  </Link>
                  <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/lab">
                    Labs
                  </Link>
                  <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/community">
                    Community
                  </Link>
                  <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/about">
                    About
                  </Link>
                </>
              )}
            </nav>

            {/* Mobile Menu Toggle */}
            <div
              className="cursor-pointer ms-auto flex items-center gap-2 lg:hidden font-medium text-primary hover:text-shadow-lg hover:text-shadow-primary/50"
            >
              <Zap className="size-4" />
              Menu
            </div>
          </div>
        </div>

        {/* Right Frame (Actions / Profile) */}
        <div
          className={twMerge([
            "w-full relative -ml-[25px] lg:flex justify-end pe-8 hidden items-center",
            "[--color-frame-1-stroke:var(--color-primary)]",
            "[--color-frame-1-fill:var(--color-primary)]/10",
            "[--color-frame-2-stroke:var(--color-primary)]/23",
            "[--color-frame-2-fill:transparent]",
          ])}
        >
          <Frame
            enableBackdropBlur
            className="drop-shadow-2xl drop-shadow-primary/40"
            paths={NAVBAR_RIGHT_ACTION_PATHS}
          />
          <div className="flex items-center -mt-3.5 z-10 mr-4">
            {isAuthenticated ? (
              <ProfileMenu />
            ) : (
              <Link to="/modules">
                <Button
                  shape="flat"
                  className="font-medium px-8 py-[0.45rem] text-xs text-white [--color-frame-1-stroke:var(--color-primary)]/80 [--color-frame-1-fill:var(--color-primary)]/20 hover:[--color-frame-1-fill:var(--color-primary)]/40 transition-all"
                >
                  <div className="flex items-center gap-2">
                    Get Started <Zap className="size-3" />
                  </div>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Far Right Edge Frame */}
      <div
        className={twMerge([
          "size-full relative -ml-[18px] hidden lg:block",
          "[--color-frame-1-stroke:var(--color-primary)]/90",
          "[--color-frame-1-fill:var(--color-primary)]/8",
          "[--color-frame-2-stroke:var(--color-primary)]/23",
          "[--color-frame-2-fill:transparent]",
        ])}
      >
        <Frame
          paths={NAVBAR_FAR_RIGHT_PATHS}
        />
      </div>
    </header>
  );
}