import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Terminal, ArrowLeft } from 'lucide-react';
import { ContentFrame } from '@/features/modules/lab/components/lab-frame';

type AuthLayoutProps = {
  children: React.ReactNode;
  title: string;
  description: string;
};

export const AuthLayout = ({ children, title, description }: AuthLayoutProps) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden font-orbitron">
      {/* Background ambient glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accent/10 blur-[150px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      <div className="z-10 w-full max-w-md">

        <ContentFrame className="w-full">
          <div className="p-6">
            <div className="space-y-1 text-center pb-6">
              <h1 className="text-2xl font-bold tracking-tight text-foreground uppercase tracking-widest text-shadow-lg text-shadow-primary/50">
                {title}
              </h1>
              <p className="text-muted-foreground font-mono text-xs uppercase tracking-widest mt-2">
                {description}
              </p>
            </div>
            <div className="space-y-4">
              {children}
            </div>
          </div>
        </ContentFrame>
      </div>
    </div>
  );
};