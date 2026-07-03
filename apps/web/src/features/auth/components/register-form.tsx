import { Loader2, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { RippleButton } from '@/components/ui/ripple-button';
import { useAnalytics } from '@/hooks/use-analytics';
import { useAuthModal } from '../store/auth-modal';
import { OAuthButtons } from './oauth-buttons';

import { registerWithEmail } from '../api/auth-api';

export const RegisterForm = () => {
  const { track } = useAnalytics();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState({ type: '', text: '' });
  const [showEmailForm, setShowEmailForm] = useState(false);

  const [isSuccess, setIsSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthMessage({ type: '', text: '' });

    try {
      await registerWithEmail(name, email, password);
      track('auth_signup', { method: 'email' });
      setIsSuccess(true);
    } catch (err: any) {
      const msg = err.message || '';
      if (msg.toLowerCase().includes('exist') || msg.toLowerCase().includes('already')) {
        setAuthMessage({ type: 'error', text: 'An account with this email already exists.' });
      } else if (msg.includes('fetch') || msg.includes('network')) {
        setAuthMessage({ type: 'error', text: 'Network error. Please try again.' });
      } else {
        setAuthMessage({ type: 'error', text: 'Unable to create account. Please check your details.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 text-center animate-in fade-in zoom-in duration-300">
        <Mail className="w-12 h-12 text-primary" />
        <h3 className="text-xl font-semibold text-foreground">Verify your email</h3>
        <p className="text-sm text-muted-foreground px-4">
          We've sent a verification link to <span className="font-medium text-foreground">{email}</span>. 
          Please check your inbox and click the link to activate your account.
        </p>
        <RippleButton 
          type="button"
          onClick={() => {
            const { setView } = useAuthModal.getState();
            setView('login');
          }}
          className="mt-4 px-6 py-2 bg-primary/10 text-primary hover:bg-primary/20 border-transparent"
        >
          Back to Sign In
        </RippleButton>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <OAuthButtons mode="signup" />
      
      {!showEmailForm ? (
        <button
          type="button"
          onClick={() => setShowEmailForm(true)}
          className="group relative flex items-center justify-center w-full h-11 px-4 text-sm font-medium text-foreground bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl shadow-sm transition-all duration-200 active:scale-[0.98]"
        >
          <Mail className="w-4 h-4 mr-2.5 transition-transform duration-200 group-hover:scale-110 shrink-0 text-primary" />
          <span>Continue with Email</span>
        </button>
      ) : (
        <div className="space-y-4 pt-1 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center gap-3 my-3">
            <div className="h-px flex-1 bg-border/40"></div>
            <span className="text-[11px] text-muted-foreground/70 font-semibold tracking-widest uppercase">Sign up with email</span>
            <div className="h-px flex-1 bg-border/40"></div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground ml-1 block mb-2">Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
            <Input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="pl-10 bg-black/40 border-white/5 text-foreground h-12 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/30"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground ml-1 block mb-2">Email</label>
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
          <label className="text-sm font-medium text-foreground ml-1 block mb-2">Password</label>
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
          className="w-full py-1.5 bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
        >
          <span className="text-sm font-medium transition-colors flex items-center justify-center">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Signing up...' : 'Sign Up'}
          </span>
        </RippleButton>
      </div>
    </form>
    </div>
    )}
    </div>
  );
};