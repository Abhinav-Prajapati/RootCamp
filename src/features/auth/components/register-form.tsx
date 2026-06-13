import { Lock,Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Input } from '@/components/ui/input';
import { RippleButton } from '@/components/ui/ripple-button';

import { registerWithEmail } from '../api/auth-api';

export const RegisterForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState({ type: '', text: '' });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthMessage({ type: '', text: '' });

    try {
      await registerWithEmail(email, password);
      setAuthMessage({ type: 'success', text: 'Registration successful! Please check your email to confirm.' });
    } catch (err: any) {
      setAuthMessage({ type: 'error', text: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleRegister} className="space-y-4">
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

      {authMessage.text && (
        <div className={`text-sm p-3 rounded-lg border ${authMessage.type === 'error'
          ? 'bg-red-500/10 text-red-400 border-red-500/30'
          : 'bg-green-500/10 text-green-400 border-green-500/30'
          }`}>
          {authMessage.text}
        </div>
      )}

      <div className="flex flex-col space-y-6 pt-4">
        <RippleButton
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
        >
          <span className="text-sm font-medium transition-colors">
            {isLoading ? 'Signing up...' : 'Sign Up'}
          </span>
        </RippleButton>

        <Link
          to="/auth/login"
          className="text-sm text-center text-muted-foreground hover:text-primary transition-colors mt-6"
        >
          Already have an account? Login here
        </Link>
      </div>
    </form>
  );
};