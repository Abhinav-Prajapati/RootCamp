import { Loader2, Mail, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { RippleButton } from '@/components/ui/ripple-button';
import { useAuthModal } from '../store/auth-modal';
import { authClient } from '@/lib/auth-client';

export const ForgotPasswordForm = () => {
  const { setView } = useAuthModal();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw error;
      }

      setMessage({ type: 'success', text: 'If an account exists, a reset link has been sent.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Something went wrong. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <button 
        onClick={() => setView('login')}
        className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Sign In
      </button>

      <form onSubmit={handleReset} className="space-y-4">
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

        {message.text && (
          <div className={`text-sm p-3 rounded-lg border ${message.type === 'error'
            ? 'bg-red-500/10 text-red-400 border-red-500/30'
            : 'bg-green-500/10 text-green-400 border-green-500/30'
            }`}>
            {message.text}
          </div>
        )}

        <div className="flex flex-col space-y-6 pt-4">
          <RippleButton
            type="submit"
            disabled={isLoading || message.type === 'success'}
            className="w-full py-1.5 bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
          >
            <span className="text-sm font-medium transition-colors flex items-center justify-center">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </span>
          </RippleButton>
        </div>
      </form>
    </div>
  );
};
