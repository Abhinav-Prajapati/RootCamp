import React, { createContext, use, useEffect, useMemo } from 'react';

import { logoutUser as logoutUserAPI } from '@/features/auth/api/auth-api';
import { useSession } from '@/lib/auth-client';
import { posthog } from '@/lib/posthog';

export type UserRole = 'admin' | 'user' | null;

interface AuthContextType {
  session: any | null;
  user: any | null;
  role: UserRole;
  loading: boolean;
  logoutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  role: null,
  loading: true,
  logoutUser: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { data, isPending } = useSession();

  // Better Auth doesn't have a role by default in the base schema,
  // so we'll default it to 'user' for now, or you can add a role field to the user table later.
  const role = (data?.user as any)?.role || 'user';

  // Identify the user in PostHog when the session loads.
  useEffect(() => {
    if (data?.user) {
      posthog.identify(data.user.id, {
        email: data.user.email,
        name: data.user.name,
        role,
      });
    }
  }, [data?.user?.id]);

  const logoutUser = async () => {
    await logoutUserAPI();
    // Reset the PostHog session so the next anonymous user doesn't
    // inherit this user's identity.
    posthog.reset();
  };

  const value = useMemo(() => ({
    session: data?.session || null,
    user: data?.user || null,
    role,
    loading: isPending,
    logoutUser,
  }), [data, isPending]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => use(AuthContext);