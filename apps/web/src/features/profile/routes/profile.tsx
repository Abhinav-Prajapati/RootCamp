import { Calendar, Flag, LayoutGrid, Loader2, Mail, User, Zap } from 'lucide-react';

import { Navbar } from '@/components/navbar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DotPattern } from '@/components/ui/dot-pattern';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/providers/auth';

import { useUserProfile } from '../api/get-user-profile';
import { EditProfileModal } from '../components/edit-profile-modal';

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

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden flex flex-col">
      <DotPattern
        className="fixed inset-0 z-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
        width={24}
        height={24}
        cr={0.8}
      />

      <div className="fixed inset-x-0 top-0 h-60 bg-gradient-to-b from-background via-background/60 to-transparent z-[1] pointer-events-none" />

      <div className="relative z-[2] flex-1">
        <Navbar />

        {/* Main Content */}
        <main className="container mx-auto px-6 pt-28 pb-14 flex flex-col items-center">
          <div className="w-full max-w-4xl space-y-8">

            {/* USER PROFILE CARD */}
            <Card className="bg-background/60 pb-2 backdrop-blur-md border-border/50 shadow-xl overflow-visible">
              <CardHeader>
                <CardTitle className="text-primary text-2xl font-semibold">
                  User Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col md:flex-row items-center md:items-start gap-8 pt-4">

                {/* Avatar Section */}
                <div className="relative group shrink-0">
                  <Avatar className="w-32 h-32 border-2 border-primary/20 shadow-lg shadow-primary/10">
                    <AvatarImage src={profile?.avatar_url || ''} alt={profile?.name || 'User'} className="object-cover" />
                    <AvatarFallback className="bg-background">
                      <User className="w-12 h-12 text-primary/40" />
                    </AvatarFallback>
                  </Avatar>

                  {/* Edit Button overlaps the avatar slightly */}
                  <div className="absolute -bottom-2 -right-2 z-20 transition-transform hover:scale-110">
                    {profile && <EditProfileModal profile={profile} onSuccess={() => refetch()} />}
                  </div>
                </div>

                {/* User Info Section */}
                <div className="space-y-4 text-center md:text-left flex-1 mt-2">
                  <h1 className="text-4xl font-bold text-foreground">
                    {profile?.name || 'User'}
                  </h1>

                  <div className="flex flex-col space-y-2 mt-4 text-muted-foreground">
                    <div className="flex items-center justify-center md:justify-start gap-3">
                      <Mail className="w-5 h-5 text-primary" />
                      <span className="text-base">{user.email || 'abhinav@example.com'}</span>
                    </div>
                    <div className="flex items-center justify-center md:justify-start gap-3">
                      <Calendar className="w-5 h-5 text-primary" />
                      <span className="text-base">
                        Member since{' '}
                        {profile?.created_at
                          ? new Date(profile.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                          })
                          : 'May 2024'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ACCOUNT OVERVIEW CARD */}
            <Card className="bg-background/60 backdrop-blur-md border-border/50 shadow-xl">
              <CardHeader>
                <CardTitle className="text-primary text-2xl font-semibold">
                  Account Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-4">

                  {/* Role */}
                  <div className="flex flex-col items-center md:items-start gap-2">
                    <div className="flex items-center gap-2 mb-1">
                      <Flag className="w-6 h-6 text-primary" />
                      <p className="text-sm font-medium text-muted-foreground">Role</p>
                    </div>
                    <p className="text-3xl font-semibold text-foreground">
                      {profile?.role === 'admin' ? 'Admin' : 'Student'}
                    </p>
                  </div>

                  {/* Modules Completed */}
                  <div className="flex flex-col items-center md:items-start gap-2 relative">
                    <div className="hidden md:block absolute -left-4 top-0 bottom-0">
                      <Separator orientation="vertical" className="bg-border/50" />
                    </div>
                    <div className="block md:hidden w-full mb-4">
                      <Separator orientation="horizontal" className="bg-border/50" />
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <LayoutGrid className="w-6 h-6 text-primary" />
                      <p className="text-sm font-medium text-muted-foreground">Modules Completed</p>
                    </div>
                    <p className="text-3xl font-semibold text-foreground">
                      {profile?.modules_completed ?? 0}
                    </p>
                  </div>

                  {/* Total XP */}
                  <div className="flex flex-col items-center md:items-start gap-2 relative">
                    <div className="hidden md:block absolute -left-4 top-0 bottom-0">
                      <Separator orientation="vertical" className="bg-border/50" />
                    </div>
                    <div className="block md:hidden w-full mb-4">
                      <Separator orientation="horizontal" className="bg-border/50" />
                    </div>
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="w-6 h-6 text-primary" />
                      <p className="text-sm font-medium text-muted-foreground">Total XP</p>
                    </div>
                    <p className="text-3xl font-semibold text-foreground">
                      {profile?.total_xp ?? 0} XP
                    </p>
                  </div>

                </div>
              </CardContent>
            </Card>

          </div>
        </main>
      </div>
    </div>
  );
};