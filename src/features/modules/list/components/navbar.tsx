import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Terminal, ShieldAlert, LayoutTemplate, Activity, Zap } from 'lucide-react';
import { ProfileMenu } from "@/features/auth";
import { useAuth } from "@/providers/auth";
import { Frame } from "@/components/ui/frame"; // Cosmic UI Frame component
import { cn } from '@/lib/utils';
import { twMerge } from 'tailwind-merge';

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
          paths={JSON.parse(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100% - 6","0"],["L","100% - 11","100% - 64"],["L","100% + 0","0% + 29"],["L","0","11"],["L","0","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","0","14"],["L","100% - 7","33"]]}]'
          )}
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
            paths={JSON.parse(
              '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","6","0"],["L","100% - 6.5","0"],["L","100% + 0","0% + 9"],["L","100% - 28","100% - 15"],["L","162","100% - 15"],["L","164","100% - 30"],["L","153","100% - 15"],["L","27","100% - 15"],["L","0","0% + 8"],["L","6","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","32","100% - 15"],["L","0% + 152.5","100% - 15"],["L","0% + 163.5","100% - 29"],["L","0% + 161.5","100% - 15"],["L","100% - 32.5","100% - 15"],["L","100% - 36.5","100% - 7"],["L","0% + 163.5","100% - 7"],["L","0% + 165.5","100% - 23"],["L","0% + 152.5","100% - 7"],["L","37","100% - 7"],["L","32","100% - 15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","0","0% + 33"],["M","4","0% + 33"],["L","0% + 18.5","100% - 12"],["L","0% + 23.5","100% - 12"],["L","29","100% + 0"],["L","155","100% - 0"],["L","160","100% - 8"],["L","161","100% - 0"],["L","100% - 28","100% + 0"],["L","100% - 23","100% - 11"],["L","100% - 17","100% - 11"],["L","100% - 14","100% - 14"],["L","100% + 0","100% - 14"]],"name":"Frame 3"}]'
            )}
          />
          <div className="flex items-center mt-4.5 relative">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 me-10 lg:me-16">
              <Terminal className="h-5 w-5 text-primary drop-shadow-primary" />
              <span className="font-bold text-shadow-lg text-shadow-primary tracking-widest uppercase">
                RootCamp
              </span>
            </Link>

            {/* Nav Links */}
            <nav className="hidden lg:flex gap-6 font-medium">
              {navLinks.map((link) => {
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
              })}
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
            paths={JSON.parse(
              '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","19","0"],["L","100% - 5","0"],["L","100% + 0","0% + 7"],["L","100% - 36","100% - 20"],["L","0","100% - 20"],["L","25","8.999992370605469"],["L","19","1"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","25","100% - 14"],["L","100% - 32","100% - 13"],["L","100% - 15","36"]],"name":"Frame 2"}]'
            )}
          />
          <div className="flex items-center -mt-3.5 z-10 mr-4">
            {/* Profile Menu injected into the Cosmic right slot */}
            <ProfileMenu />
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
          paths={JSON.parse(
            '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","12","0"],["L","100% + 0","0"],["L","100% + 0","0% + 16"],["L","0","100% - 42"],["L","18","7"],["L","12","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","3","100% - 36"],["L","100% + 0","20"]],"name":"Frame 2"}]'
          )}
        />
      </div>
    </header>
  );
}