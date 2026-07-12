import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import { Navigate, useParams } from 'react-router-dom';

import { InteractiveLab } from "@/features/modules";

export default function InteractiveLabRoute() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/modules" replace />;
  }

  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300 relative bg-background">
      {/* Top command-center ambient glow */}
      <div className="fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-teal-950/20 via-background/80 to-transparent z-[1] pointer-events-none" />
      <div className="fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_80%_40%_at_50%_-10%,rgba(20,184,166,0.09),transparent)] z-[1] pointer-events-none" />

      <div className="relative z-[2] flex flex-col flex-1">
        <NuqsAdapter>
          <InteractiveLab slug={slug} />
        </NuqsAdapter>
      </div>
    </div>
  );
}