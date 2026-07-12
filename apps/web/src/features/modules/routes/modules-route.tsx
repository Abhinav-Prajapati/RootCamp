import { Navbar } from "@/components/navbar";
import { DotPattern } from "@/components/ui/dot-pattern";

import { ModulesList } from "../list/components/modules-list";

export default function ModulesRoute() {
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

      <div className="relative z-[2]">
        <Navbar />
        <main className="container flex-1 mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
          <ModulesList />
        </main>
      </div>
    </div>
  );
}