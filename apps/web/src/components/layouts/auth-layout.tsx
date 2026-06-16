import React from 'react';

import { AnimatedGridPattern } from '@/components/ui/animated-grid-pattern';
import { MagicCard } from '@/components/ui/magic-card';
import { cn } from '@/lib/utils';

type AuthLayoutProps = {
  children: React.ReactNode;
  title: string;
  description: string;
};

export const AuthLayout = ({ children, title, description }: AuthLayoutProps) => {

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background Pattern */}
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

      {/* Background ambient glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accent/10 blur-[150px] pointer-events-none" />

      <div className="z-10 w-full max-w-md">
        <MagicCard
          className="w-full rounded-2xl shadow-2xl border-white/5"
          gradientColor="rgba(255,255,255,0.03)"
          gradientOpacity={0.8}
        >
          <div className="p-8">
            <div className="space-y-2 text-center pb-8 border-b border-white/5 mb-8">
              <h1 className="text-4xl font-bold tracking-tight text-foreground text-shadow-lg text-shadow-primary/50">
                {title}
              </h1>
              <p className="text-muted-foreground text-sm mt-2">
                {description}
              </p>
            </div>
            <div className="space-y-4">
              {children}
            </div>
          </div>
        </MagicCard>
      </div>
    </div>
  );
};