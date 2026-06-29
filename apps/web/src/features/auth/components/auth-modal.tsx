import { DialogTitle } from '@radix-ui/react-dialog';
import { useAuthModal } from '../store/auth-modal';
import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';
import { OnboardingForm } from './onboarding-form';
import { ForgotPasswordForm } from './forgot-password-form';
import { Dialog, DialogContent, DialogDescription, DialogHeader } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

export function AuthModal() {
  const { isOpen, view, close, setView } = useAuthModal();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className={cn("p-0 overflow-hidden bg-background border-border/50 shadow-2xl shadow-black transition-all", view === 'onboarding' ? "sm:max-w-[450px]" : "sm:max-w-[400px]")}>
        {view === 'onboarding' ? (
          <OnboardingForm />
        ) : view === 'forgot-password' ? (
          <div className="p-5">
            <DialogHeader className="flex flex-col items-center text-center space-y-4 pt-0 mb-6">
              <div className="flex justify-center mb-2">
                <img src="/rootcamp-logo.svg" alt="RootCamp Logo" className="size-16 object-contain brightness-0 invert" />
              </div>
              <div className="space-y-1">
                <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                  Reset Password
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  Enter your email to receive a reset link
                </DialogDescription>
              </div>
            </DialogHeader>
            <ForgotPasswordForm />
          </div>
        ) : (
          <>
            <div className="p-5 pb-3">
              <DialogHeader className="flex flex-col items-center text-center space-y-4 pt-0">
                <div className="flex justify-center mb-2">
                  <img src="/rootcamp-logo.svg" alt="RootCamp Logo" className="size-16 object-contain brightness-0 invert" />
                </div>
                <div className="space-y-1">
                  <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                    Welcome to RootCamp
                  </DialogTitle>
                  <DialogDescription className="text-sm text-muted-foreground">
                    Choose your preferred way to sign in
                  </DialogDescription>
                </div>
              </DialogHeader>
            </div>

            <div className="px-5 pb-5 pt-0">
              <Tabs
                value={view}
                onValueChange={(v) => setView(v as 'login' | 'register')}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 mb-4 bg-muted/50 p-1">
                  <TabsTrigger value="login" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">Sign In</TabsTrigger>
                  <TabsTrigger value="register" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">Sign Up</TabsTrigger>
                </TabsList>
                <TabsContent value="login" className="mt-0 outline-none">
                  <div className="flex items-center gap-4 my-4">
                    <div className="h-px flex-1 bg-border/50"></div>
                    <span className="text-xs text-muted-foreground font-medium tracking-wider uppercase">Email</span>
                    <div className="h-px flex-1 bg-border/50"></div>
                  </div>
                  <LoginForm />
                </TabsContent>
                <TabsContent value="register" className="mt-0 outline-none">
                  <div className="flex items-center gap-4 my-4">
                    <div className="h-px flex-1 bg-border/50"></div>
                    <span className="text-xs text-muted-foreground font-medium tracking-wider uppercase">Email</span>
                    <div className="h-px flex-1 bg-border/50"></div>
                  </div>
                  <RegisterForm />
                </TabsContent>
              </Tabs>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
