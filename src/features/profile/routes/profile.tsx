import { useAuth } from '@/providers/auth';
import { useUserProfile } from '../api/get-user-profile';
import { EditProfileModal } from '../components/edit-profile-modal';
import { Navbar } from '@/components/navbar';
import { Frame } from '@/components/ui/frame';
import { Loader2, Mail, Calendar, Flag, LayoutGrid, Zap, User } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export const ProfilePage = () => {
  const { user } = useAuth();
  const { data: profile, isLoading, refetch } = useUserProfile({ userId: user?.id || '' });

  if (!user) {
    return <div className="flex items-center justify-center h-screen text-foreground">Not authenticated</div>;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const framePath = `[{"show":true,"style":{"strokeWidth":"1.5","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","16","0"],["L","100% - 16","0"],["L","100%","16"],["L","100%","100% - 16"],["L","100% - 16","100%"],["L","16","100%"],["L","0","100% - 16"],["L","0","16"],["L","16","0"]]}]`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      {/* Main Content */}
      <div className="container mx-auto px-6 pt-24 pb-16 flex flex-col items-center">

        <div className="w-full max-w-5xl space-y-12">

          {/* USER PROFILE SECTION */}
          <section>
            <h2 className="text-primary font-bold tracking-widest uppercase mb-4 text-sm drop-shadow-[0_0_10px_rgba(var(--color-primary),0.5)]">
              User Profile
            </h2>

            <div className="relative font-orbitron group">
              {/* Cosmic ui Frame Background */}
              <div
                className={twMerge([
                  "absolute inset-0 z-0 size-full transition-all duration-500",
                  "[--color-frame-1-stroke:var(--color-primary)]/40",
                  "group-hover:[--color-frame-1-stroke:var(--color-primary)]/70",
                  "[--color-frame-1-fill:transparent]",
                  "group-hover:drop-shadow-[0_0_20px_rgba(var(--color-primary),0.15)]"
                ])}
              >
                <Frame className="w-full h-full" paths={JSON.parse(framePath)} />
              </div>

              {/* Content */}
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between p-8 md:p-10 gap-6 backdrop-blur-[2px]">

                <div className="flex items-center gap-8">
                  {/* Avatar Container */}
                  <div className="relative w-28 h-28 shrink-0">

                    {/* Inner Image Wrapper (This has overflow-hidden to crop the image) */}
                    <div className="w-full h-full rounded-full border border-primary/30 flex items-center justify-center bg-background/50 shadow-[0_0_15px_rgba(var(--color-primary),0.1)] overflow-hidden">
                      {profile?.avatar_url ? (
                        <img
                          src={profile.avatar_url}
                          alt={profile.name || 'User'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-12 h-12 text-primary/40" />
                      )}
                    </div>

                    {/* Edit Modal Trigger (Placed OUTSIDE the overflow-hidden container) */}
                    <div className="absolute bottom-0 right-0 z-20 translate-x-1/4 translate-y-1/4">
                      {profile && <EditProfileModal profile={profile} onSuccess={() => refetch()} />}
                    </div>

                  </div>

                  {/* User Info */}
                  <div className="space-y-3 font-exo">
                    <h1 className="text-3xl font-orbitron font-bold text-foreground tracking-widest uppercase">
                      {profile?.name || 'User'}
                    </h1>
                    <div className="flex items-center gap-3 text-foreground/70">
                      <Mail className="w-4 h-4 text-primary" />
                      <span>{user.email || 'abhinav@example.com'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-foreground/70">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>
                        Member since{' '}
                        {profile?.created_at
                          ? new Date(profile.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                          })
                          : 'May 2024'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ACCOUNT OVERVIEW SECTION */}
          <section>
            <h2 className="text-primary font-bold tracking-widest uppercase mb-4 text-sm drop-shadow-[0_0_10px_rgba(var(--color-primary),0.5)]">
              Account Overview
            </h2>

            <div className="relative font-orbitron group">
              {/* Sci-fi Frame Background */}
              <div
                className={twMerge([
                  "absolute inset-0 z-0 size-full transition-all duration-500",
                  "[--color-frame-1-stroke:var(--color-primary)]/40",
                  "group-hover:[--color-frame-1-stroke:var(--color-primary)]/70",
                  "[--color-frame-1-fill:transparent]",
                  "group-hover:drop-shadow-[0_0_20px_rgba(var(--color-primary),0.15)]"
                ])}
              >
                <Frame className="w-full h-full" paths={JSON.parse(framePath)} />
              </div>

              {/* Content Grid */}
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 p-8 gap-8 md:gap-0 backdrop-blur-[2px]">

                {/* Column 1: Role */}
                <div className="flex items-start gap-4 md:pr-8">
                  <Flag className="w-6 h-6 text-primary mt-1 shrink-0 drop-shadow-[0_0_5px_rgba(var(--color-primary),0.5)]" />
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest font-exo">Role</p>
                    <p className="text-lg font-bold text-foreground tracking-wider">
                      {profile?.role === 'admin' ? 'ADMIN' : '—'}
                    </p>
                  </div>
                </div>

                {/* Column 2: Modules Completed */}
                <div className="flex items-start gap-4 md:px-8 md:border-l border-primary/20">
                  <LayoutGrid className="w-6 h-6 text-primary mt-1 shrink-0 drop-shadow-[0_0_5px_rgba(var(--color-primary),0.5)]" />
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest font-exo">Modules Completed</p>
                    <p className="text-lg font-bold text-foreground tracking-wider">
                      {profile?.modules_completed ?? 0}
                    </p>
                  </div>
                </div>

                {/* Column 3: Total XP */}
                <div className="flex items-start gap-4 md:pl-8 md:border-l border-primary/20">
                  <Zap className="w-6 h-6 text-primary mt-1 shrink-0 drop-shadow-[0_0_5px_rgba(var(--color-primary),0.5)]" />
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-foreground/60 uppercase tracking-widest font-exo">Total XP</p>
                    <p className="text-lg font-bold text-foreground tracking-wider">
                      {profile?.total_xp ?? 0} XP
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};