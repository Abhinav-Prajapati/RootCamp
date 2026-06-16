import React, { createContext, use, useMemo } from 'react';

import { logoutUser as logoutUserAPI } from '@/features/auth/api/auth-api';
import { useSession } from '@/lib/auth-client';
import type { Database } from '@/types/database.types';

export type UserRole = Database['public']['Enums']['user_role'] | null;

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

  const value = useMemo(() => ({
    session: data?.session || null,
    user: data?.user || null,
    role,
    loading: isPending,
    logoutUser: logoutUserAPI,
  }), [data, isPending]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => use(AuthContext);