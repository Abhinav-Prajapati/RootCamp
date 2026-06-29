import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "@/providers/auth";
import { useAuthModal } from "@/features/auth/store/auth-modal";

import { Navbar } from "@/components/navbar";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { DotPattern } from "@/components/ui/dot-pattern";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { Meteors } from "@/components/ui/meteors";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { cn } from "@/lib/utils";

export default function RootCampLanding() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { isOpen } = useAuthModal();

  if (!loading && user && !isOpen) {
    return <Navigate to="/modules" replace />;
  }

  return (
    <div className="min-h-screen text-foreground font-sans overflow-x-hidden relative">
      {/* ── Background layers ── */}
      <DotPattern
        className="fixed inset-0 z-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"
        width={20}
        height={20}
        cr={1}
      />
      <Meteors number={12} />

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Hero Content ── */}
      <main className="container mx-auto px-4 sm:px-6 flex flex-col items-center pt-48 pb-20 relative z-10">

        {/* Tagline Badge */}
        <BlurFade delay={0.1}>
          <div className="group mb-8 inline-flex items-center rounded-full border border-border/60 bg-muted/40 px-5 py-2 text-sm backdrop-blur-sm transition-all hover:border-border hover:bg-muted/60">
            <AnimatedShinyText className="text-muted-foreground text-xs font-medium tracking-widest uppercase">
              Zero Configuration Required
            </AnimatedShinyText>
          </div>
        </BlurFade>

        {/* Hero Headline */}
        <BlurFade delay={0.2}>
          <h1 className="text-4xl md:text-6xl font-bold text-center text-foreground mb-6 tracking-tight leading-[1.1]">
            Real Linux environments.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-100 to-neutral-400">
              Right in your browser.
            </span>
          </h1>
        </BlurFade>

        {/* Subtitle */}
        <BlurFade delay={0.3}>
          <p className="text-muted-foreground text-lg md:text-xl text-center max-w-2xl mb-16">
            Ditch the heavy virtual machines and cloud servers. RootCamp boots a full terminal instantly via WebAssembly so you can focus on learning, not configuring.
          </p>
        </BlurFade>

        {/* CTA Button */}
        <BlurFade delay={0.4}>
          <div className="flex justify-center mb-10">
            <InteractiveHoverButton
              onClick={() => navigate('/modules')}
              className="px-6 py-2 text-lg font-medium"
            >
              Start Learning for Free
            </InteractiveHoverButton>
          </div>
        </BlurFade>

        {/* Terminal Window */}
        <BlurFade delay={0.5}>
          <div className="w-[50vw] relative aspect-video">
            <div
              className={cn(
                "w-full h-full relative overflow-hidden rounded-xl",
                "border border-border/50 bg-black/60 backdrop-blur-xl",
                "shadow-2xl shadow-black/40"
              )}
            >
              {/* Border Beam */}
              <BorderBeam
                size={200}
                duration={10}
                colorFrom="#9E7AFF"
                colorTo="#FE8BBB"
                borderWidth={1.5}
              />

              <div className="p-6 flex flex-col font-mono text-sm md:text-base h-full">
                {/* Terminal Header */}
                <div className="flex items-center justify-between border-b border-border/30 pb-4 mb-4">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
                  </div>
                  <div className="text-muted-foreground text-xs tracking-wider">ROOT@ROOTCAMP:~</div>
                </div>

                {/* Terminal Content */}
                <div className="text-neutral-300 leading-relaxed flex-1 overflow-hidden">
                  <div className="flex gap-4">
                    <div className="hidden sm:block text-[#1793d1] whitespace-pre">
                      {`           .
          / \\
         /   \\
        /^.   \\
       /  .-.  \\
      /  (   )  \\
     / _.~   ~._ \\
    /.^         ^.\\`}
                    </div>
                    <div className="flex flex-col justify-center">
                      <div><span className="text-neutral-100 font-bold">root</span>@<span className="text-neutral-100 font-bold">rootcamp</span></div>
                      <div className="text-border">-------------------</div>
                      <div><span className="text-neutral-100 font-bold">OS:</span> Arch Linux (x86 32)</div>
                      <div><span className="text-neutral-100 font-bold">Host:</span> Browser WASM Engine</div>
                      <div><span className="text-neutral-100 font-bold">Kernel:</span> 6.6.0-rootcamp-custom</div>
                      <div><span className="text-neutral-100 font-bold">Uptime:</span> 42 mins</div>
                      <div><span className="text-neutral-100 font-bold">Packages:</span> 404 (pacman)</div>
                      <div><span className="text-neutral-100 font-bold">Shell:</span> zsh 5.9</div>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center">
                    <span className="text-green-400">root@rootcamp:~#</span>
                    <TypingAnimation
                      words={["ls -la /modules", "cat README.md", "systemctl status", "whoami"]}
                      className="ml-2 text-neutral-200 text-sm"
                      duration={80}
                      deleteSpeed={40}
                      pauseDelay={2000}
                      loop
                      cursorStyle="block"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BlurFade>

        {/* Footer */}
        <BlurFade delay={0.6}>
          <div className="text-center text-muted-foreground mt-24 text-sm tracking-wide">
            Powered by WASM & v86 ∙ Deployed by{" "}
            <a
              href="https://github.com/Abhinav-Prajapati"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-foreground/80 hover:text-foreground transition-colors underline underline-offset-4"
            >
              Abhinav
            </a>
            .
          </div>
        </BlurFade>
      </main>
    </div>
  );
}