import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Briefcase, ChevronRight, Code2, Cpu, Loader2, Rocket, TerminalSquare } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

import { useUpdateOnboardingInfo, type UpdateOnboardingInfoDTO } from '@/features/onboarding/api/update-onboarding-info';
import { useAuthModal } from '../store/auth-modal';

export const OnboardingForm = () => {
  const navigate = useNavigate();
  const { close } = useAuthModal();
  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState<UpdateOnboardingInfoDTO['linuxExperience'] | ''>('');
  const [goal, setGoal] = useState('');

  const updateOnboarding = useUpdateOnboardingInfo({
    mutationConfig: {
      onSuccess: () => {
        close();
        navigate('/modules');
      },
    }
  });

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
    <div className="p-6">
      <DialogHeader className="flex flex-col items-center text-center space-y-2 mb-8">
        <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">
          Welcome to RootCamp
        </DialogTitle>
        <DialogDescription className="text-base text-muted-foreground">
          Let's personalize your learning terminal.
        </DialogDescription>
      </DialogHeader>

      {/* Progress Bar */}
      <div className="flex gap-2 mb-8">
        <div className="h-1.5 w-1/2 bg-primary rounded-full transition-all duration-500" />
        <div className={cn("h-1.5 w-1/2 rounded-full transition-all duration-500", step === 2 ? "bg-primary" : "bg-muted")} />
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
          <h2 className="text-xl font-semibold text-foreground text-center">What is your current Linux experience?</h2>
          <div className="grid grid-cols-1 gap-3">
            {([
              { id: 'beginner' as const, label: 'Absolute Beginner', desc: 'Never touched a terminal', icon: BookOpen },
              { id: 'intermediate' as const, label: 'Intermediate', desc: 'Knows some commands', icon: TerminalSquare },
              { id: 'advanced' as const, label: 'Advanced', desc: 'Sysadmin / DevOps', icon: Cpu }
            ]).map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => setExperience(lvl.id)}
                className={cn(
                  "flex items-center text-left p-4 rounded-xl border transition-all duration-200",
                  experience === lvl.id
                    ? "border-primary bg-primary/10 text-primary shadow-[0_0_15px_rgba(var(--primary),0.1)]"
                    : "border-white/5 bg-black/20 text-muted-foreground hover:bg-white/5 hover:border-white/10"
                )}
              >
                <lvl.icon className="w-6 h-6 mr-4 shrink-0 text-foreground" />
                <div className="flex flex-col">
                  <span className="font-semibold text-foreground">{lvl.label}</span>
                  <span className="text-xs opacity-70">{lvl.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
          <h2 className="text-xl font-semibold text-foreground text-center">What are your primary goals?</h2>
          <div className="grid grid-cols-1 gap-3">
            {[
              { id: 'career', label: 'Career Growth', desc: 'Get a tech job', icon: Briefcase },
              { id: 'academic', label: 'Academic', desc: 'For a class or school', icon: Code2 },
              { id: 'hobby', label: 'Hobbyist', desc: 'Just curious', icon: Rocket }
            ].map((g) => (
              <button
                key={g.id}
                onClick={() => setGoal(g.id)}
                className={cn(
                  "flex items-center text-left p-4 rounded-xl border transition-all duration-200",
                  goal === g.id
                    ? "border-primary bg-primary/10 text-primary shadow-[0_0_15px_rgba(var(--primary),0.1)]"
                    : "border-white/5 bg-black/20 text-muted-foreground hover:bg-white/5 hover:border-white/10"
                )}
              >
                <g.icon className="w-6 h-6 mr-4 shrink-0 text-foreground" />
                <div className="flex flex-col">
                  <span className="font-semibold text-foreground">{g.label}</span>
                  <span className="text-xs opacity-70">{g.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Actions */}
      <div className="mt-8 flex justify-end">
        <Button
          size="lg"
          onClick={handleNext}
          disabled={(step === 1 && !experience) || (step === 2 && !goal) || updateOnboarding.isPending}
          className="gap-2 font-medium w-full"
        >
          {updateOnboarding.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : null}
          {step === 1 ? 'Continue' : updateOnboarding.isPending ? 'Loading...' : 'Start Learning'}
          {!updateOnboarding.isPending && <ChevronRight className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
};
