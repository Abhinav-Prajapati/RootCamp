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
      {/* Top gradient fade */}
      <div className="fixed inset-x-0 top-0 h-60 bg-gradient-to-b from-background via-background/60 to-transparent z-[1] pointer-events-none" />

      <div className="relative z-[2] flex flex-col flex-1">
        <NuqsAdapter>
          <InteractiveLab slug={slug} />
        </NuqsAdapter>
      </div>
    </div>
  );
}