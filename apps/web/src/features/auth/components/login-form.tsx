import { Loader2, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Input } from '@/components/ui/input';
import { RippleButton } from '@/components/ui/ripple-button';
import { useAnalytics } from '@/hooks/use-analytics';

import { loginWithEmail } from '../api/auth-api';

export const LoginForm = () => {
  const navigate = useNavigate();
  const { track } = useAnalytics();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await loginWithEmail(email, password);
      track('auth_login', { method: 'email' });
      navigate('/modules'); // Or wherever your protected route is
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.includes('fetch') || msg.includes('network')) {
        setError('Network error. Please try again.');
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground ml-1">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
            <Input
              type="email"
              placeholder="hacker@rootcamp.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="pl-10 bg-black/40 border-white/5 text-foreground h-12 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/30"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground ml-1">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="pl-10 bg-black/40 border-white/5 text-foreground h-12 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/30"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="text-sm p-3 rounded-lg border bg-red-500/10 text-red-400 border-red-500/30">
          {error}
        </div>
      )}

      <div className="flex flex-col space-y-6 pt-4">
        <RippleButton
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
        >
          <span className="text-sm font-medium transition-colors flex items-center justify-center">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Logging in...' : 'Login'}
          </span>
        </RippleButton>

        <Link
          to="/auth/register"
          className="text-sm text-center mt-6 self-center group"
        >
          <span className="text-white/80 group-hover:text-white transition-colors">Need an account?</span>{' '}
          <span className="text-blue-500 group-hover:text-blue-400 border-b border-blue-500/30 group-hover:border-blue-400 pb-0.5 transition-colors">Register here</span>
        </Link>
      </div>
    </form>
  );
};