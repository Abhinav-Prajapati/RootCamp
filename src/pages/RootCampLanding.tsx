
// pages/RootCampLanding.tsx
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ColorBends from '@/components/ColorBends';
import DotField from '@/components/DotField';
import Noise from '@/components/Noise';


const Navbar = () => {
  // Floating, Frosted Glass Navbar
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl mx-auto flex items-center justify-between px-6 py-4 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl z-50">

      {/* Logo Area */}
      <div className="flex items-center gap-3 cursor-pointer">
        <div className="w-8 h-8 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-blue-500">
            <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="3" fill="currentColor" />
          </svg>
        </div>
        <span className="text-xl font-bold tracking-wide text-white">RootCamp</span>
      </div>

      {/* Navigation Links */}
      <div className="hidden md:flex items-center gap-10 text-sm font-medium">
        <a href="#" className="text-white relative py-1 after:content-[''] after:absolute after:-bottom-6 after:left-0 after:w-full after:h-0.5 after:bg-blue-500 after:shadow-[0_0_8px_rgba(59,130,246,0.8)]">Home</a>
        <Link to="/lab" className="text-gray-400 hover:text-white transition-colors py-1">
          Labs
        </Link>
        <a href="#" className="text-gray-400 hover:text-white transition-colors py-1">Community</a>
        <a href="#" className="text-gray-400 hover:text-white transition-colors py-1">About</a>
      </div>

      <Link to="/modules" className="bg-blue-500 hover:bg-blue-600 transition-colors text-white px-4 py-2 rounded-lg flex items-center gap-2">
        Get Started
      </Link>
    </div>
  );
};

const Hero = () => {
  return (
    <main className="relative flex flex-col items-center justify-center flex-1 w-full text-center px-4 pt-32 z-10 overflow-hidden">

      {/* --- MASTER BACKGROUND CONTAINER --- */}
      <div className="absolute inset-0 w-full h-full -z-10 pointer-events-auto">

        {/* Layer 1: ColorBends (Absolute Bottom) */}
        <div className="absolute inset-0 z-0">
          <ColorBends
            rotation={90}
            speed={0.2}
            colors={["#5227FF", "#FF9FFC", "#7cff67"]}
            transparent
            autoRotate={0}
            scale={1}
            frequency={1}
            warpStrength={1}
            mouseInfluence={0}
            parallax={0.5}
            noise={0}
            iterations={1}
            intensity={0.4}
            bandWidth={6}
          />
        </div>

        {/* Layer 2: DotField (Middle) */}
        {/* pointer-events-none ensures it doesn't block mouse movements from reaching the ColorBends underneath */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <DotField
            dotRadius={2}
            dotSpacing={16}
            cursorRadius={500}
            cursorForce={0}
            bulgeOnly
            bulgeStrength={67}
            glowRadius={0}
            sparkle={false}
            waveAmplitude={0}
            gradientFrom="rgba(168, 85, 247, 0.35)"
            gradientTo="rgba(180, 151, 207, 0.25)"
            glowColor="#120F17"
          />
        </div>

        {/* Layer 3: Noise Texture (Top Background Layer) */}
        <div className="absolute inset-0 z-20 pointer-events-none mix-blend-overlay">
          <Noise
            patternSize={120}
            patternScaleX={1}
            patternScaleY={1}
            patternRefreshInterval={3}
            patternAlpha={20}
          />
        </div>
      </div>

      {/* --- MAIN FOREGROUND CONTENT --- */}
      <div className="flex flex-col items-center justify-center max-w-4xl mx-auto z-30 pointer-events-none">
        <div className="mb-8 pointer-events-auto">
          <span className="text-blue-400 text-[11px] font-bold tracking-[0.2em] uppercase bg-blue-900/20 px-4 py-2 rounded-full border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)] backdrop-blur-sm">
            Level Up. Stay Curious.
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-[1.1] pointer-events-auto drop-shadow-2xl">
          Master Linux.<br />Build Real Skills.
        </h1>

        <p className="text-gray-400 text-lg md:text-xl max-w-2xl mb-12 font-light pointer-events-auto drop-shadow-lg">
          Hands-on labs, real-world challenges, and a community that grows with you.
        </p>

        {/* Button Wrapper */}
        <div className="pointer-events-auto">
          <Link to="/modules" className="bg-blue-500 hover:bg-blue-600 transition-colors text-white px-6 py-3 rounded-lg flex items-center gap-2 font-medium shadow-lg shadow-blue-500/20">
            Start Learning
            <ChevronRight className="w-5 h-5 ml-1" />
          </Link>
        </div>
      </div>
    </main>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-black font-sans selection:bg-blue-500/30 flex flex-col relative overflow-hidden">
      {/* Subtle radial glow to ensure text readability */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.1)_0%,transparent_60%)] pointer-events-none z-0"></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <Hero />
      </div>
    </div>
  );
}