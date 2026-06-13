import { useParams, Navigate } from 'react-router-dom';
import { InteractiveLab } from "@/features/modules";
import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import { DotPattern } from "@/components/ui/dot-pattern";

export default function InteractiveLabRoute() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/modules" replace />;
  }

  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300 relative">
      <DotPattern
        className="fixed inset-0 z-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]"
        width={24}
        height={24}
        cr={0.8}
      />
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