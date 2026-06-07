import { createContext, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { twMerge } from "tailwind-merge";
import { Navbar } from "@/components/navbar";
import { Frame } from "@/components/ui/frame";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export const MobileMenuContext = createContext<{
  showMenu: boolean;
  setShowMenu: React.Dispatch<React.SetStateAction<boolean>>;
}>({
  showMenu: true,
  setShowMenu: () => { },
});

export default function App() {
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();

  const menuContextValue = useMemo(() => ({ showMenu, setShowMenu }), [showMenu, setShowMenu]);

  return (
    <MobileMenuContext.Provider value={menuContextValue}>
      <div
        className={twMerge([
          "min-h-screen text-white font-sans font-orbitron overflow-x-hidden",
          // ✅ Cosmic UI exact background: noise texture + temper glow
          "before:fixed before:inset-0 before:bg-noise before:z-[-1]",
          "after:bg-temper after:opacity-15 after:bg-contain after:fixed after:inset-0 after:blur-xl after:z-[-1]",
        ])}
      >
        <div className="before:fixed before:inset-x-0 before:top-0 before:h-80 before:bg-gradient-to-b before:from-black/50 before:to-transparent before:z-[-1]">

          {/* ── Navbar ── */}
          <Navbar />

          {/* ── Hero Content ── */}
          <main className="container mx-auto px-4 sm:px-6 flex flex-col items-center pt-48 pb-20 relative z-10 font-orbitron">

            <div className="mb-8">
              <span className="text-primary text-[11px] font-bold tracking-[0.2em] uppercase bg-primary/10 px-5 py-2.5 rounded-none border border-primary/30 shadow-[0_0_15px_rgba(var(--color-primary),0.2)] backdrop-blur-md">
                Level Up. Stay Curious.
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-center text-white mb-6 tracking-tight leading-[1.1] text-shadow-xl text-shadow-primary/20">
              Master Linux.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Build Real Skills.</span>
            </h1>

            <p className="text-foreground/70 text-lg md:text-xl text-center max-w-2xl mb-16">
              Hands-on labs, real-world challenges, and a community that grows with you. Step into the virtual environment instantly.
            </p>

            {/* Terminal Window */}
            <div className="w-full max-w-4xl relative">
              {/* Get Started Button - Positioned above terminal */}
              <div className="flex justify-center mb-6">
                <Button
                  onClick={() => navigate('/modules')}
                  shape="flat"
                  className="font-medium px-8 py-[0.45rem] text-xs text-white [--color-frame-1-stroke:var(--color-primary)]/80 [--color-frame-1-fill:var(--color-primary)]/20 hover:[--color-frame-1-fill:var(--color-primary)]/40 transition-all"
                >
                  <div className="flex items-center gap-2">
                    Get Started <Zap className="size-3" />
                  </div>
                </Button>
              </div>

              <div
                className={twMerge([
                  "w-full h-[400px] relative",
                  "[--color-frame-1-stroke:var(--color-primary)]/40",
                  "[--color-frame-1-fill:#0a0a0c]/80",
                ])}
              >
                <Frame
                  enableBackdropBlur
                  className="drop-shadow-2xl shadow-primary/20"
                  paths={JSON.parse(
                    '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","20","0"],["L","100% - 20","0"],["L","100%","20"],["L","100%","100% - 20"],["L","100% - 20","100%"],["L","20","100%"],["L","0","100% - 20"],["L","0","20"],["L","20","0"]]}]'
                  )}
                />
                <div className="absolute inset-0 p-6 flex flex-col font-mono text-sm md:text-base">
                  <div className="flex items-center justify-between border-b border-primary/20 pb-4 mb-4">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-none bg-primary/40 rotate-45"></div>
                      <div className="w-3 h-3 rounded-none bg-primary/60 rotate-45"></div>
                      <div className="w-3 h-3 rounded-none bg-primary/80 rotate-45"></div>
                    </div>
                    <div className="text-primary/70 text-xs tracking-wider">ROOT@ROOTCAMP:~</div>
                  </div>

                  <div className="text-gray-300 leading-relaxed flex-1 overflow-hidden">
                    <div className="flex gap-4">
                      <div className="hidden sm:block text-primary whitespace-pre">
                        {`    .--.
   |o_o |
   |:_/ |
  //   \\ \\
 (|     | )
/'\\_   _/\`\\
\\___)=(___/`}
                      </div>
                      <div className="flex flex-col justify-center">
                        <div><span className="text-primary font-bold">root</span>@<span className="text-primary font-bold">rootcamp</span></div>
                        <div className="text-foreground/40">-------------------</div>
                        <div><span className="text-primary font-bold">OS:</span> Alpine Linux v3.19 (x86_64)</div>
                        <div><span className="text-primary font-bold">Host:</span> Browser WASM Engine</div>
                        <div><span className="text-primary font-bold">Kernel:</span> 6.6.0-rootcamp-custom</div>
                        <div><span className="text-primary font-bold">Uptime:</span> 42 mins</div>
                        <div><span className="text-primary font-bold">Packages:</span> 404 (apk)</div>
                        <div><span className="text-primary font-bold">Shell:</span> zsh 5.9</div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <span className="text-primary">root@rootcamp:~#</span> <span className="animate-pulse">_</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>


            <div className="text-center text-foreground/50 mt-24 text-sm font-mono tracking-wide">
              Powered by WASM & v86 ∙ Deployed by{" "}
              <span className="font-medium text-foreground/80">Abhinav</span>{" "}
              ∙ Signal traceable on{" "}
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary hover:text-primary/80 transition-colors"
              >
                GitHub
              </a>
              .
            </div>
          </main>

        </div>
      </div>
    </MobileMenuContext.Provider>
  );
}