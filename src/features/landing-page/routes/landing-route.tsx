import { createContext, useState } from "react";
import { twMerge } from "tailwind-merge";
import { Zap, Terminal as TerminalIcon } from "lucide-react";
import { Frame } from "@/components/ui/frame";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export const MobileMenuContext = createContext<{
  showMenu: boolean;
  setShowMenu: React.Dispatch<React.SetStateAction<boolean>>;
}>({
  showMenu: true,
  setShowMenu: () => { },
});

export default function App() {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <MobileMenuContext.Provider value={{ showMenu, setShowMenu }}>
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
          <div className="h-18 mt-2 mx-2 lg:-mt-px lg:-mx-px flex fixed top-0 inset-x-0 z-50">

            {/* Left Wing Frame — exact Cosmic UI */}
            <div
              className={twMerge([
                "size-full relative -mr-[11px] hidden lg:block",
                "[--color-frame-1-stroke:var(--color-primary)]/90",
                "[--color-frame-1-fill:var(--color-primary)]/8",
                "[--color-frame-2-stroke:var(--color-primary)]/23",
                "[--color-frame-2-fill:transparent]",
              ])}
            >
              <Frame
                className="drop-shadow-2xl drop-shadow-primary"
                paths={JSON.parse(
                  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","0","0"],["L","100% - 6","0"],["L","100% - 11","100% - 64"],["L","100% + 0","0% + 29"],["L","0","11"],["L","0","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","0","14"],["L","100% - 7","33"]]}]'
                )}
              />
            </div>

            {/* Center Main Nav Frame */}
            <div className="flex lg:container h-full relative flex-none w-full">
              <div
                className={twMerge([
                  "flex-none h-full px-14 relative w-full lg:w-auto",
                  "[--color-frame-1-stroke:var(--color-primary)]",
                  "[--color-frame-1-fill:var(--color-primary)]/20",
                  "[--color-frame-2-stroke:var(--color-primary)]/57",
                  "[--color-frame-2-fill:transparent]",
                  "[--color-frame-3-stroke:var(--color-primary)]/23",
                  "[--color-frame-3-fill:transparent]",
                ])}
              >
                {/* ✅ enableBackdropBlur added — this is what gives the frosted glass blur */}
                <Frame
                  enableBackdropBlur
                  className="drop-shadow-2xl drop-shadow-primary/40"
                  paths={JSON.parse(
                    '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","6","0"],["L","100% - 6.5","0"],["L","100% + 0","0% + 9"],["L","100% - 28","100% - 15"],["L","162","100% - 15"],["L","164","100% - 30"],["L","153","100% - 15"],["L","27","100% - 15"],["L","0","0% + 8"],["L","6","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","32","100% - 15"],["L","0% + 152.5","100% - 15"],["L","0% + 163.5","100% - 29"],["L","0% + 161.5","100% - 15"],["L","100% - 32.5","100% - 15"],["L","100% - 36.5","100% - 7"],["L","0% + 163.5","100% - 7"],["L","0% + 165.5","100% - 23"],["L","0% + 152.5","100% - 7"],["L","37","100% - 7"],["L","32","100% - 15"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-3-stroke)","fill":"var(--color-frame-3-fill)"},"path":[["M","0","0% + 33"],["M","4","0% + 33"],["L","0% + 18.5","100% - 12"],["L","0% + 23.5","100% - 12"],["L","29","100% + 0"],["L","155","100% - 0"],["L","160","100% - 8"],["L","161","100% - 0"],["L","100% - 28","100% + 0"],["L","100% - 23","100% - 11"],["L","100% - 17","100% - 11"],["L","100% - 14","100% - 14"],["L","100% + 0","100% - 14"]],"name":"Frame 3"}]'
                  )}
                />
                <div className="flex items-center mt-4.5 relative">
                  <Link
                    to="/"
                    className="me-12 flex items-center gap-2 font-bold tracking-widest text-shadow-lg text-shadow-primary uppercase"
                  >
                    <TerminalIcon className="size-5" />
                    <span>ROOT</span><span>@</span><span>CAMP</span>
                  </Link>
                  <div className="hidden lg:flex gap-8 font-medium text-sm [&>a]:transition-all">
                    <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/">
                      Home
                    </Link>
                    <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/lab">
                      Labs
                    </Link>
                    <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/community">
                      Community
                    </Link>
                    <Link className="text-white/80 hover:text-white hover:text-shadow-lg hover:text-shadow-primary/50" to="/about">
                      About
                    </Link>
                  </div>
                  <div
                    onClick={() => setShowMenu(true)}
                    className="cursor-pointer ms-auto flex items-center gap-2 lg:hidden font-medium"
                  >
                    <Zap className="size-4" />
                    Menu
                  </div>
                </div>
              </div>

              {/* Right Action Frame */}
              <div
                className={twMerge([
                  "w-full relative -ml-[25px] lg:flex justify-end pe-8 hidden",
                  "[--color-frame-1-stroke:var(--color-primary)]",
                  "[--color-frame-1-fill:var(--color-primary)]/10",
                  "[--color-frame-2-stroke:var(--color-primary)]/23",
                  "[--color-frame-2-fill:transparent]",
                ])}
              >
                {/* ✅ enableBackdropBlur added — matches Cosmic UI exactly */}
                <Frame
                  enableBackdropBlur
                  className="drop-shadow-2xl drop-shadow-primary/40"
                  paths={JSON.parse(
                    '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","19","0"],["L","100% - 5","0"],["L","100% + 0","0% + 7"],["L","100% - 36","100% - 20"],["L","0","100% - 20"],["L","25","8.999992370605469"],["L","19","1"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","25","100% - 14"],["L","100% - 32","100% - 13"],["L","100% - 15","36"]],"name":"Frame 2"}]'
                  )}
                />
                <div className="flex items-center -mt-3.5">
                  <Link to="/modules">
                    <Button
                      shape="flat"
                      className="font-medium px-8 py-[0.45rem] text-xs text-white [--color-frame-1-stroke:var(--color-primary)]/80 [--color-frame-1-fill:var(--color-primary)]/20 hover:[--color-frame-1-fill:var(--color-primary)]/40 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        Get Started <Zap className="size-3" />
                      </div>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Far Right Wing Frame — exact Cosmic UI */}
            <div
              className={twMerge([
                "size-full relative -ml-[18px] hidden lg:block",
                "[--color-frame-1-stroke:var(--color-primary)]/90",
                "[--color-frame-1-fill:var(--color-primary)]/8",
                "[--color-frame-2-stroke:var(--color-primary)]/23",
                "[--color-frame-2-fill:transparent]",
              ])}
            >
              <Frame
                paths={JSON.parse(
                  '[{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-1-stroke)","fill":"var(--color-frame-1-fill)"},"path":[["M","12","0"],["L","100% + 0","0"],["L","100% + 0","0% + 16"],["L","0","100% - 42"],["L","18","7"],["L","12","0"]]},{"show":true,"style":{"strokeWidth":"1","stroke":"var(--color-frame-2-stroke)","fill":"var(--color-frame-2-fill)"},"path":[["M","3","100% - 36"],["L","100% + 0","20"]],"name":"Frame 2"}]'
                )}
              />
            </div>
          </div>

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
            <div className="w-full max-w-4xl relative mt-4">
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