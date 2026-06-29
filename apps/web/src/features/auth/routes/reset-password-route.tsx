import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Loader2 } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Input } from '@/components/ui/input';
import { RippleButton } from '@/components/ui/ripple-button';
import { Navbar } from '@/components/navbar';
import { DotPattern } from '@/components/ui/dot-pattern';

export const ResetPasswordRoute = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token: token || undefined,
      });

      if (error) throw error;

      setMessage({ type: 'success', text: 'Password reset successfully! Redirecting...' });
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to reset password. The link might be expired or invalid.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-foreground font-sans relative flex flex-col">
      <DotPattern
        className="fixed inset-0 z-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"
        width={20}
        height={20}
        cr={1}
      />
      <Navbar />
      
      <main className="flex-1 flex flex-col justify-center items-center p-4 relative z-10">
        <div className="w-full max-w-md p-8 rounded-2xl border border-border/50 bg-black/60 backdrop-blur-xl shadow-2xl shadow-black/40">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Set New Password</h1>
            <p className="text-sm text-muted-foreground mt-2">Enter your new password below.</p>
          </div>

          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground ml-1 block mb-2">New Password</label>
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
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground ml-1 block mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/50" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="pl-10 bg-black/40 border-white/5 text-foreground h-12 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground/30"
                  />
                </div>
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

            <div className="pt-4">
              <RippleButton
                type="submit"
                disabled={isLoading || message.type === 'success' || !token}
                className="w-full py-2 bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
              >
                <span className="text-sm font-medium transition-colors flex items-center justify-center">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading ? 'Resetting...' : 'Reset Password'}
                </span>
              </RippleButton>
            </div>
            
            {!token && (
              <p className="text-xs text-red-400 text-center mt-2">
                Missing reset token in URL.
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
};
