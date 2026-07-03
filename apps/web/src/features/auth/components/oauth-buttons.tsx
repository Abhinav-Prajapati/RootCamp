import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useAnalytics } from '@/hooks/use-analytics';
import { loginWithOAuth } from '../api/auth-api';

const GithubIcon = () => (
  <svg className="w-4 h-4 mr-2.5 transition-transform duration-200 group-hover:scale-110 shrink-0 fill-current" viewBox="0 0 24 24">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
  </svg>
);

const GoogleIcon = () => (
  <svg className="w-4 h-4 mr-2.5 transition-transform duration-200 group-hover:scale-110 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.06 21.3 7.24 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H1.01C.37 7.45 0 8.9 0 10.45c0 1.55.37 3 1.01 4.28l4.01-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.79 0 3.4.62 4.66 1.83l3.5-3.5C18.08 1.14 15.3 0 12 0 7.24 0 3.06 2.7 1.01 6.17l4.01 3.14c.98-2.95 3.73-5.14 6.98-5.14Z"
    />
  </svg>
);

interface OAuthButtonsProps {
  mode?: 'signin' | 'signup';
}

export const OAuthButtons = ({ mode = 'signin' }: OAuthButtonsProps) => {
  const { track } = useAnalytics();
  const [loadingProvider, setLoadingProvider] = useState<'github' | 'google' | null>(null);
  const [error, setError] = useState<string>('');

  const handleOAuthLogin = async (provider: 'github' | 'google') => {
    if (loadingProvider) return;
    setLoadingProvider(provider);
    setError('');

    try {
      track('auth_social_login_click', { provider, mode });
      await loginWithOAuth(provider);
    } catch (err: any) {
      const msg = err?.message || 'Failed to initialize social login. Please try again.';
      setError(msg);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="space-y-3 w-full">
      <button
        type="button"
        disabled={loadingProvider !== null}
        onClick={() => handleOAuthLogin('github')}
        className="group relative flex items-center justify-center w-full h-11 px-4 text-sm font-medium text-white bg-black/80 hover:bg-black/90 dark:bg-white/10 dark:hover:bg-white/15 border border-white/10 hover:border-white/20 rounded-xl shadow-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        {loadingProvider === 'github' ? (
          <Loader2 className="w-4 h-4 mr-2.5 animate-spin text-white" />
        ) : (
          <GithubIcon />
        )}
        <span>Continue with GitHub</span>
      </button>

      <button
        type="button"
        disabled={loadingProvider !== null}
        onClick={() => handleOAuthLogin('google')}
        className="group relative flex items-center justify-center w-full h-11 px-4 text-sm font-medium text-foreground bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl shadow-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        {loadingProvider === 'google' ? (
          <Loader2 className="w-4 h-4 mr-2.5 animate-spin text-primary" />
        ) : (
          <GoogleIcon />
        )}
        <span>Continue with Google</span>
      </button>

      {error && (
        <div className="text-xs p-3 rounded-lg border bg-red-500/10 text-red-400 border-red-500/30 animate-in fade-in zoom-in duration-200">
          {error}
        </div>
      )}
    </div>
  );
};
