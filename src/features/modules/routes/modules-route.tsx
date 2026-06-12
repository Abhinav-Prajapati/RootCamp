import { Navbar } from "@/components/navbar";
import { ModulesList } from "../list/components/modules-list";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { DotPattern } from "@/components/ui/dot-pattern";

export default function ModulesRoute() {
  return (
    <div className="min-h-screen text-foreground font-sans flex flex-col transition-colors duration-300 relative">
      {/* Background layers — Magic UI only */}
      <FlickeringGrid
        className="fixed inset-0 z-0 opacity-15"
        squareSize={4}
        gridGap={6}
        flickerChance={0.08}
        color="rgb(120, 120, 120)"
        maxOpacity={0.3}
      />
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
        <main className="container flex-1 mx-auto px-4 sm:px-0 pt-28 pb-20">
          <ModulesList />
        </main>
      </div>
    </div>
  );
}