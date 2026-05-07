// pages/RootCampLanding.tsx
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Terminal } from 'xterm';
import 'xterm/css/xterm.css';

import ColorBends from '@/components/ColorBends';
import DotField from '@/components/DotField';
import Noise from '@/components/Noise';
import { ShimmerButton } from "@/components/ui/shimmer-button"

const Navbar = () => {
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl mx-auto flex items-center justify-between px-4 py-2 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl z-50">
      <div className="flex items-center gap-3 cursor-pointer">
        <div className="w-8 h-8 flex items-center justify-center">
          <img
            src="logo.png"
            alt="Root Camp Logo"
            className="w-full h-full object-contain"
          />
        </div>
        <span className="text-xl font-bold tracking-wide text-white">RootCamp</span>
      </div>

      <div className="hidden md:flex items-center gap-10 text-sm font-medium">
        <a href="#" className="text-white relative py-1 after:content-[''] after:absolute after:-bottom-6 after:left-0 after:w-full after:h-0.5 after:bg-blue-500 after:shadow-[0_0_8px_rgba(59,130,246,0.8)]">Home</a>
        <Link to="/lab" className="text-gray-400 hover:text-white transition-colors py-1">Labs</Link>
        <a href="#" className="text-gray-400 hover:text-white transition-colors py-1">Community</a>
        <a href="#" className="text-gray-400 hover:text-white transition-colors py-1">About</a>
      </div>

      <Link to="/modules">
        <ShimmerButton shimmerSize='2px'>
          <span className="text-center text-sm leading-none tracking-tight whitespace-pre-wrap text-white lg:text-lg">
            Get Started
          </span>
        </ShimmerButton>
      </Link>

    </div>
  );
};

const Hero = () => {
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      theme: {
        background: 'rgba(0,0,0,0)',
        foreground: '#e4e4e7',
        cursor: '#3b82f6',
        selectionBackground: 'rgba(59, 130, 246, 0.3)',
      },
      allowTransparency: true,
      fontFamily: '"Fira Code", "Menlo", "Consolas", monospace',
      fontSize: 16,
      cols: 90,
      rows: 28,
      disableStdin: true,
      cursorBlink: true,
    });

    term.open(terminalRef.current);

    const cBlue = "\x1b[34m";
    const cCyan = "\x1b[36m";
    const cGray = "\x1b[90m";
    const cReset = "\x1b[0m";
    const cBold = "\x1b[1m";

    const logo = [
      `${cBlue}    .--.${cReset}      `,
      `${cBlue}   |o_o |${cReset}     `,
      `${cBlue}   |:_/ |${cReset}     `,
      `${cBlue}  //   \\ \\${cReset}    `,
      `${cBlue} (|     | )${cReset}   `,
      `${cBlue}/'\\_   _/\`\\${cReset}  `,
      `${cBlue}\\___)=(___/${cReset}  `
    ];

    const info = [
      `${cCyan}${cBold}root${cReset}@${cCyan}${cBold}rootcamp${cReset}`,
      `${cGray}-------------------${cReset}`,
      `${cCyan}${cBold}OS:${cReset} Alpine Linux v3.19 (x86_64)`,
      `${cCyan}${cBold}Host:${cReset} Browser WASM Engine`,
      `${cCyan}${cBold}Kernel:${cReset} 6.6.0-rootcamp-custom`,
      `${cCyan}${cBold}Uptime:${cReset} 42 mins`,
      `${cCyan}${cBold}Packages:${cReset} 404 (apk)`,
      `${cCyan}${cBold}Shell:${cReset} zsh 5.9`,
      `${cCyan}${cBold}CPU:${cReset} WebAssembly Virtual Core`,
      `${cCyan}${cBold}Memory:${cReset} 128MiB / 1024MiB`
    ];

    term.writeln("\r\n");

    const lines = Math.max(logo.length, info.length);
    for (let i = 0; i < lines; i++) {
      const left = logo[i] || "             ";
      const right = info[i] || "";
      term.writeln(`  ${left}  ${right}`);
    }

    term.write(`\r\n\r\n${cCyan}root@rootcamp${cReset}:~# `);

    return () => term.dispose();
  }, []);

  return (
    <>
      <div className="fixed inset-0 w-screen h-screen z-0 pointer-events-none">
        {/* Layer 1: ColorBends */}
        <div className="absolute inset-0 z-0">
          <ColorBends rotation={90} speed={0.2} colors={["#5227FF", "#FF9FFC", "#7cff67"]} transparent autoRotate={0} scale={1} frequency={1} warpStrength={1} mouseInfluence={0} parallax={1} noise={0} iterations={1} intensity={0.4} bandWidth={6} />
        </div>

        {/* Layer 2: DotField */}
        <div className="absolute inset-0 z-10">
          <DotField dotRadius={2} dotSpacing={16} cursorRadius={500} cursorForce={0} bulgeOnly bulgeStrength={67} glowRadius={100} sparkle={false} waveAmplitude={0} gradientFrom="rgba(168, 85, 247, 0.35)" gradientTo="rgba(180, 151, 207, 0.25)" glowColor="#120F17" />
        </div>

        {/* Layer 3: Noise */}
        <div className="absolute inset-0 z-20 mix-blend-overlay">
          <Noise patternSize={120} patternScaleX={1} patternScaleY={1} patternRefreshInterval={3} patternAlpha={20} />
        </div>

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.1)_0%,transparent_60%)] z-30"></div>
      </div>

      {/* Set to z-10 so it sits above the fixed background */}
      <main className="relative flex flex-col items-center justify-between w-full min-h-screen pt-40 z-10">

        <div className="flex flex-col items-center text-center max-w-4xl mx-auto px-4">
          <div className="mb-8">
            <span className="text-blue-400 text-[11px] font-bold tracking-[0.2em] uppercase bg-blue-900/20 px-4 py-2 rounded-full border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)] backdrop-blur-sm">
              Level Up. Stay Curious.
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-[1.1] drop-shadow-2xl">
            Master Linux.<br />Build Real Skills.
          </h1>

          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mb-12 font-light drop-shadow-lg">
            Hands-on labs, real-world challenges, and a community that grows with you.
          </p>
        </div>
        <div className="w-full bg-black/85 max-w-5xl translate-y-[60px] shadow-[0_0_80px_rgba(0,0,0,0.8)] rounded-xl overflow-hidden border border-white/10 backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-white/80 shadow-[0_0_5px_rgba(255,255,255,0.4)]"></div>
              <div className="w-3 h-3 rounded-full bg-white/60 shadow-[0_0_5px_rgba(255,255,255,0.3)]"></div>
              <div className="w-3 h-3 rounded-full bg-white/40 shadow-[0_0_5px_rgba(255,255,255,0.2)]"></div>
            </div>
            <div className="text-xs text-gray-400 font-mono flex-1 text-center pr-8">
              root@rootcamp:~
            </div>
          </div>
          <div className="p-6 h-[600px]" ref={terminalRef}></div>
        </div>
      </main>

      <div className="h-[400px] w-full z-10 relative"></div>
    </>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-black font-sans selection:bg-blue-500/30 overflow-x-hidden relative">
      <Navbar />
      <Hero />
    </div>
  );
}