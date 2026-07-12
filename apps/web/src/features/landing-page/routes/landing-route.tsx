import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "@/providers/auth";
import { useAuthModal } from "@/features/auth/store/auth-modal";

import { Navbar } from "@/components/navbar";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { DotPattern } from "@/components/ui/dot-pattern";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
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
        className="fixed inset-0 z-0 opacity-20 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]"
        width={24}
        height={24}
        cr={1}
      />

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Hero Content ── */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center pt-32 sm:pt-40 md:pt-48 pb-16 sm:pb-20 relative z-10">

        {/* Tagline Badge */}
        <BlurFade delay={0.1}>
          <div className="group mb-6 sm:mb-8 inline-flex items-center rounded-full border border-border/50 bg-muted/30 px-4 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm backdrop-blur-sm transition-all hover:border-border hover:bg-muted/50">
            <span className="text-muted-foreground font-mono text-xs font-medium tracking-widest uppercase">
              Interactive Linux Labs
            </span>
          </div>
        </BlurFade>

        {/* Hero Headline */}
        <BlurFade delay={0.2}>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-center text-foreground mb-4 sm:mb-6 tracking-tight leading-[1.12]">
            Master the command line.<br />
            <span className="text-neutral-300 font-normal">
              Through hands-on practice.
            </span>
          </h1>
        </BlurFade>

        {/* Subtitle */}
        <BlurFade delay={0.3}>
          <p className="text-muted-foreground text-base sm:text-lg md:text-xl text-center max-w-2xl mb-10 sm:mb-14 px-2">
            Build real muscle memory with guided command-line modules. Practice file systems, permissions, networking, and shell scripting in a live terminal—no setup required.
          </p>
        </BlurFade>

        {/* CTA Button */}
        <BlurFade delay={0.4}>
          <div className="flex justify-center mb-10 sm:mb-12">
            <InteractiveHoverButton
              onClick={() => navigate('/modules')}
              className="px-6 py-2.5 text-base sm:text-lg font-medium"
            >
              Explore Learning Modules
            </InteractiveHoverButton>
          </div>
        </BlurFade>

        {/* Terminal Window */}
        <BlurFade delay={0.5} className="w-full flex justify-center">
          <div
            className="w-full sm:w-[92vw] md:w-[84vw] lg:w-[78vw] xl:w-[68vw] max-w-[1200px] relative"
            role="region"
            aria-label="RootCamp interactive terminal preview"
          >
            <div
              className={cn(
                "w-full relative overflow-hidden rounded-xl",
                "border border-border/50 bg-black/60 backdrop-blur-xl",
                "shadow-2xl shadow-black/40"
              )}
            >
              {/* Border Beam */}
              <BorderBeam
                size={200}
                duration={10}
                colorFrom="#EAEAEA"
                colorTo="#525252"
                borderWidth={1.5}
              />

              <div className="p-5 sm:p-6 lg:p-10 flex flex-col font-mono text-xs sm:text-sm md:text-base min-h-[360px] sm:min-h-[440px] lg:min-h-[540px] xl:min-h-[620px]">
                {/* Terminal Header */}
                <div className="flex items-center justify-between border-b border-border/30 pb-3 sm:pb-4 mb-5 lg:mb-8 select-none">
                  <div className="flex gap-1.5 sm:gap-2" aria-hidden="true">
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-neutral-600/50 bg-neutral-700/80 hover:bg-neutral-500 transition-colors"></div>
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-neutral-600/50 bg-neutral-700/80 hover:bg-neutral-500 transition-colors"></div>
                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-neutral-600/50 bg-neutral-700/80 hover:bg-neutral-500 transition-colors"></div>
                  </div>
                  <div className="text-muted-foreground text-xs tracking-wider font-medium">ROOT@ROOTCAMP:~</div>
                </div>

                {/* Terminal Content */}
                <div className="text-neutral-300 leading-relaxed overflow-x-auto flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-muted-foreground/70 text-xs sm:text-sm lg:text-base mb-4 sm:mb-6 select-none">
                      <span className="text-teal-400 font-semibold">root@rootcamp:~#</span> neofetch
                    </div>
                    <div className="flex gap-6 sm:gap-8 lg:gap-14 items-center sm:items-start">
                      <div
                        className="hidden sm:block text-[#1793d1] whitespace-pre text-xs md:text-sm lg:text-base shrink-0 select-none"
                        aria-hidden="true"
                      >
                        {`           .
          / \\
         /   \\
        /^.   \\
       /  .-.  \\
      /  (   )  \\
     / _.~   ~._ \\
    /.^         ^.\\`}
                      </div>
                      <div className="flex flex-col justify-center text-xs sm:text-sm md:text-base lg:text-lg space-y-1">
                        <div><span className="text-neutral-100 font-bold">root</span>@<span className="text-neutral-100 font-bold">rootcamp</span></div>
                        <div className="text-border select-none" aria-hidden="true">-------------------</div>
                        <div><span className="text-neutral-100 font-bold">OS:</span> Arch Linux (x86 32)</div>
                        <div><span className="text-neutral-100 font-bold">Host:</span> Browser WASM Engine</div>
                        <div><span className="text-neutral-100 font-bold">Kernel:</span> 6.6.0-rootcamp-custom</div>
                        <div><span className="text-neutral-100 font-bold">Uptime:</span> 42 mins</div>
                        <div><span className="text-neutral-100 font-bold">Packages:</span> 404 (pacman)</div>
                        <div><span className="text-neutral-100 font-bold">Shell:</span> zsh 5.9</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 lg:mt-12 flex items-center flex-wrap gap-2 pt-4 border-t border-border/20">
                    <span className="text-teal-400 font-mono text-xs sm:text-sm lg:text-base font-semibold select-none">root@rootcamp:~#</span>
                    <TypingAnimation
                      words={["ls -la /modules", "cat README.md", "systemctl status", "whoami"]}
                      className="text-neutral-200 text-xs sm:text-sm lg:text-base font-mono"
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
          <div className="text-center text-muted-foreground mt-16 sm:mt-24 text-xs sm:text-sm tracking-wide">
            Powered by WASM & v86 ∙ Deployed by{" "}
            <a
              href="https://github.com/Abhinav-Prajapati"
              target="_blank"
              rel="noreferrer noopener"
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