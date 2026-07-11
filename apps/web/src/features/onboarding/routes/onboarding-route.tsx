import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, Briefcase, ChevronRight, Code2, Cpu, Loader2, Rocket, TerminalSquare } from 'lucide-react';

import { AnimatedGridPattern } from '@/components/ui/animated-grid-pattern';
import { Button } from '@/components/ui/button';
import { MagicCard } from '@/components/ui/magic-card';
import { useAuth } from '@/providers/auth';
import { cn } from '@/lib/utils';
import { useUpdateOnboardingInfo, type UpdateOnboardingInfoDTO } from '../api/update-onboarding-info';

export const OnboardingRoute = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState<UpdateOnboardingInfoDTO['linuxExperience'] | ''>('');
  const [goal, setGoal] = useState('');

  const updateOnboarding = useUpdateOnboardingInfo({
    mutationConfig: {
      onSuccess: () => {
        navigate('/modules');
      },
    }
  });

  if (!loading && !user) {
    return <Navigate to="/auth/login" replace />;
  }

  const handleNext = () => {
    if (step === 1 && experience) setStep(2);
    else if (step === 2 && goal && experience) {
      updateOnboarding.mutate({
        linuxExperience: experience,
        primaryGoal: goal
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <AnimatedGridPattern
        numSquares={30}
        maxOpacity={0.1}
        duration={3}
        repeatDelay={1}
        className={cn(
          "[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]",
          "inset-x-0 inset-y-[-30%] h-[200%] skew-y-12"
        )}
      />

      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accent/10 blur-[150px] pointer-events-none" />

      <div className="z-10 w-full max-w-2xl">
        <div className="mb-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground">
            Welcome to Root<span className="text-primary">@</span>Camp
          </h1>
          <p className="text-muted-foreground mt-3 text-lg">
            Let's personalize your learning terminal.
          </p>
        </div>

        <MagicCard
          className="w-full rounded-2xl shadow-2xl border-white/5 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-150 fill-mode-both"
          gradientColor="rgba(255,255,255,0.03)"
          gradientOpacity={0.8}
        >
          <div className="p-8 md:p-10">
            {/* Progress Bar */}
            <div className="flex gap-2 mb-8">
              <div className="h-1.5 w-1/2 bg-primary rounded-full transition-all duration-500" />
              <div className={cn("h-1.5 w-1/2 rounded-full transition-all duration-500", step === 2 ? "bg-primary" : "bg-muted")} />
            </div>

            {/* Step 1 */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
                <h2 className="text-xl font-semibold text-foreground">What is your current Linux experience?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {([
                    { id: 'beginner' as const, label: 'Absolute Beginner', desc: 'Never touched a terminal', icon: BookOpen },
                    { id: 'intermediate' as const, label: 'Intermediate', desc: 'Knows some commands', icon: TerminalSquare },
                    { id: 'advanced' as const, label: 'Advanced', desc: 'Sysadmin / DevOps', icon: Cpu }
                  ]).map((lvl) => (
                    <button
                      key={lvl.id}
                      onClick={() => setExperience(lvl.id)}
                      className={cn(
                        "flex flex-col items-center text-center p-6 rounded-xl border transition-all duration-200",
                        experience === lvl.id
                          ? "border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(var(--primary),0.2)]"
                          : "border-white/5 bg-black/20 text-muted-foreground hover:bg-white/5 hover:border-white/10"
                      )}
                    >
                      <lvl.icon className="w-8 h-8 mb-4" />
                      <span className="font-semibold text-foreground mb-1">{lvl.label}</span>
                      <span className="text-xs opacity-70">{lvl.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
                <h2 className="text-xl font-semibold text-foreground">What are your primary goals?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'career', label: 'Career Growth', desc: 'Get a tech job', icon: Briefcase },
                    { id: 'academic', label: 'Academic', desc: 'For a class or school', icon: Code2 },
                    { id: 'hobby', label: 'Hobbyist', desc: 'Just curious', icon: Rocket }
                  ].map((g) => (
                    <button
                      key={g.id}
                      onClick={() => setGoal(g.id)}
                      className={cn(
                        "flex flex-col items-center text-center p-6 rounded-xl border transition-all duration-200",
                        goal === g.id
                          ? "border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(var(--primary),0.2)]"
                          : "border-white/5 bg-black/20 text-muted-foreground hover:bg-white/5 hover:border-white/10"
                      )}
                    >
                      <g.icon className="w-8 h-8 mb-4" />
                      <span className="font-semibold text-foreground mb-1">{g.label}</span>
                      <span className="text-xs opacity-70">{g.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Actions */}
            <div className="mt-10 flex justify-end">
              <Button
                size="lg"
                onClick={handleNext}
                disabled={(step === 1 && !experience) || (step === 2 && !goal) || updateOnboarding.isPending}
                className="gap-2 font-medium"
              >
                {updateOnboarding.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : null}
                {step === 1 ? 'Continue' : updateOnboarding.isPending ? 'Booting...' : 'Boot Terminal'}
                {!updateOnboarding.isPending && <ChevronRight className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </MagicCard>
      </div>
    </div>
  );
};
