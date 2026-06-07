import React, { createContext, use, useEffect, useState, useMemo } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/database.types';
import { jwtDecode } from 'jwt-decode';
import { logoutUser as logoutUserAPI } from '@/features/auth/api/auth-api';

export type UserRole = Database['public']['Enums']['user_role'] | null;

interface AuthContextType {
  session: Session | null;
  user: User | null;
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

interface SupabaseJwt {
  app_metadata: {
    user_role?: UserRole;
    [key: string]: any;
  };
  exp: number;
  [key: string]: any;
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileAndSetUser = (currentSession: Session | null) => {
      setSession(currentSession);
      setUser(currentSession?.user || null);

      if (currentSession?.access_token) {
        try {
          const decodedJwt = jwtDecode<SupabaseJwt>(currentSession.access_token);
          const currentTime = Date.now() / 1000;

          if (decodedJwt.exp && decodedJwt.exp > currentTime) {
            const jwtRole = decodedJwt.app_metadata?.user_role as UserRole;
            setRole(jwtRole || 'user');
          } else {
            console.warn('Auth token has expired.');
            setRole(null);
          }
        } catch (error) {
          console.error('Failed to parse JWT:', error);
          setRole(null);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      fetchProfileAndSetUser(initialSession);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      fetchProfileAndSetUser(currentSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo(() => ({ session, user, role, loading, logoutUser: logoutUserAPI }), [session, user, role, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => use(AuthContext);