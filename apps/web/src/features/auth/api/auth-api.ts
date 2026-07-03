import { signIn, signUp, signOut } from '@/lib/auth-client';

export const loginWithEmail = async (email: string, password: string) => {
  const { data, error } = await signIn.email({ email, password });
  if (error) throw error;
  return data;
};

export const registerWithEmail = async (name: string, email: string, password: string) => {
  const { data, error } = await signUp.email({ 
    name, 
    email, 
    password,
    callbackURL: `${window.location.origin}/verify-email` 
  });
  if (error) throw error;
  return data;
};

export const logoutUser = async () => {
  const { error } = await signOut();
  if (error) throw error;
};

export const loginWithOAuth = async (provider: 'github' | 'google') => {
  const { data, error } = await signIn.social({
    provider,
    callbackURL: `${window.location.origin}/modules`,
  });
  if (error) throw error;
  return data;
};