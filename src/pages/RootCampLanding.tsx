// pages/RootCampLanding.tsx
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="flex items-center justify-between px-6 py-6 w-full max-w-7xl mx-auto">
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

      <Link to="/modules" className="bg-blue-500 text-white px-4 py-2 rounded flex items-center gap-2">
        Get Started
      </Link>
    </nav>
  );
};

const Hero = () => {
  return (
    <main className="flex flex-col items-center justify-center flex-1 text-center px-4 mt-24 z-10">
      <div className="mb-8">
        <span className="text-blue-400 text-[11px] font-bold tracking-[0.2em] uppercase bg-blue-900/20 px-4 py-2 rounded-full border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]">
          Level Up. Stay Curious.
        </span>
      </div>

      <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-[1.1]">
        Master Linux.<br />Build Real Skills.
      </h1>

      <p className="text-gray-400 text-lg md:text-xl max-w-2xl mb-12 font-light">
        Hands-on labs, real-world challenges, and a community that grows with you.
      </p>

      {/* Shadcn Button using your Custom Variant */}
      <Link to="/modules" className="bg-blue-500 text-white px-4 py-2 rounded flex items-center gap-2">
        Start Learning
        <ChevronRight className="w-5 h-5 ml-1" />
      </Link>
    </main>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-background font-sans selection:bg-blue-500/30 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-size-[32px_32px]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.15)_0%,transparent_60%)] pointer-events-none"></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <Hero />
      </div>
    </div>
  );
}