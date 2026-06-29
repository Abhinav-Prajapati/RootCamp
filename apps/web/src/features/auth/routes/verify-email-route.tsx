import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { useAuthModal } from '../store/auth-modal';
import { Navbar } from '@/components/navbar';
import { DotPattern } from '@/components/ui/dot-pattern';
import { RippleButton } from '@/components/ui/ripple-button';

export const VerifyEmailRoute = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    const verify = async () => {
      try {
        const { error } = await authClient.verifyEmail({
          query: { token },
        });

        if (error) throw error;
        setStatus('success');
      } catch (err) {
        setStatus('error');
      }
    };

    verify();
  }, [token]);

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
        <div className="w-full max-w-md p-8 rounded-2xl border border-border/50 bg-black/60 backdrop-blur-xl shadow-2xl shadow-black/40 text-center">
          
          {status === 'loading' && (
            <div className="flex flex-col items-center">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Verifying Email...</h1>
              <p className="text-sm text-muted-foreground mt-2">Please wait while we verify your email address.</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
              <CheckCircle2 className="w-16 h-16 text-muted-foreground mb-4" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Email Verified!</h1>
              <p className="text-sm text-muted-foreground mt-2">Your email address has been successfully verified.</p>
              
              <div className="mt-8 w-full">
                <RippleButton
                  onClick={() => navigate('/modules')}
                  className="w-full py-2 bg-primary text-primary-foreground border-transparent hover:bg-primary/90"
                >
                  <span className="text-sm font-medium">Continue to App</span>
                </RippleButton>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
              <XCircle className="w-16 h-16 text-red-500 mb-4" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Verification Failed</h1>
              <p className="text-sm text-muted-foreground mt-2">
                {!token 
                  ? "Missing verification token. Please check your email link." 
                  : "The verification link is invalid or has expired."}
              </p>
              
              <div className="mt-8 w-full">
                <RippleButton
                  onClick={() => navigate('/')}
                  className="w-full py-2 bg-muted text-muted-foreground border-transparent hover:bg-muted/80"
                >
                  <span className="text-sm font-medium">Return Home</span>
                </RippleButton>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};
