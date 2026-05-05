// src/pages/ModulesPage.tsx
import { type ReactNode, useEffect, useState } from 'react';
import {
  Search, SignalMedium, Folder, Terminal,
  MonitorPlay, Ghost, FileText, Trophy,
  HelpCircle, Award, Sun, User, ChevronDown
} from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ProfileMenu } from '@/components/ui/ProfileMenu';

// Transform modulesData to include icons
const getModuleIcon = (slug: string): ReactNode => {
  const iconMap: Record<string, ReactNode> = {
    "intro-to-linux": <MonitorPlay className="w-5 h-5 text-blue-400" />,
    "files-and-folders": <Folder className="w-5 h-5 text-blue-400" />,
    "navigation-and-creation": <FileText className="w-5 h-5 text-blue-400" />,
    "system-scout": <Search className="w-5 h-5 text-blue-400" />,
    "hidden-sectors": <Ghost className="w-5 h-5 text-blue-400" />,
    "case-47": <Terminal className="w-5 h-5 text-blue-400" />,
  };
  return iconMap[slug] || <Folder className="w-5 h-5 text-blue-400" />;
};

export type Module = {
  id: string;
  title: string;
  slug: string;
  icon: ReactNode;
  difficulty: "Easy" | "Medium" | "Hard";
  type: "GUIDED" | "CHALLENGE";
  tags: string[];
  category: string;
  xp: string;
};

const ModuleNavbar = () => {
  return (
    <nav className="border-b border-blue-500/30 bg-[#030712]/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-400 mx-auto px-4 h-14 flex items-center justify-between">

        {/* Left Side: Logo and Mission Control */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-6 h-6 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-blue-500">
                <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">RootCamp</span>
          </div>
        </div>

        {/* Center Links */}
        <div className="hidden md:flex items-center gap-6">
          <a href="#" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
            <Trophy className="w-4 h-4" /> Leaderboard
          </a>
          <a href="#" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
            <Award className="w-4 h-4" /> Certificates
          </a>
          <a href="#" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
            <HelpCircle className="w-4 h-4" /> Support
          </a>
        </div>

        {/* Right Side: Tools & Profile */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white hover:bg-blue-500/10 h-9 w-9">
            <Sun className="w-4 h-4" />
          </Button>
          <ProfileMenu />
        </div>
      </div>
    </nav>
  );
};


export default function ModulesPage() {
  const [modulesArray, setModulesArray] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModules = async () => {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('is_published', true)
        .order('created_at', { ascending: true });
        
      if (data) {
        setModulesArray(data.map((mod: any) => ({
          ...mod,
          icon: getModuleIcon(mod.slug),
          category: mod.category || "Linux",
          xp: mod.xp_reward ? `+${mod.xp_reward} XP` : "+0 XP",
          tags: mod.tags || []
        })));
      }
      setLoading(false);
    };
    
    fetchModules();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-blue-400 font-mono flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
        <p className="animate-pulse">Loading curriculum...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030712] text-white font-sans relative overflow-x-hidden">

      <div className="fixed top-[-10%] left-[-10%] w-125 h-125 rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-150 h-150 rounded-full bg-blue-900/20 blur-[150px] pointer-events-none" />
      <div className="fixed top-[40%] left-[50%] -translate-x-1/2 w-200 h-75 rounded-[100%] bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-size-[40px_40px] pointer-events-none" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <ModuleNavbar />

        <div className="max-w-7xl mx-auto p-6 md:p-10 space-y-8 w-full">

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 md:gap-6">
            <div className="flex items-center gap-4 w-full md:w-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search modules..."
                className="pl-10 bg-[#0a0f1c]/80 backdrop-blur-md border-blue-500/20 text-gray-200 placeholder:text-gray-600 focus-visible:ring-blue-500/50"
              />

              <Select>
                <SelectTrigger className="bg-[#0a0f1c]/80 backdrop-blur-md border-blue-500/20 text-gray-300">
                  <SelectValue placeholder="All Difficulty" />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0f1c] border-blue-500/20 text-gray-300">
                  <SelectItem value="all">All Difficulty</SelectItem>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Select>
              <SelectTrigger className="bg-[#0a0f1c]/80 backdrop-blur-md border-blue-500/20 text-gray-300">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent className="bg-[#0a0f1c] border-blue-500/20 text-gray-300">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="incomplete">Incomplete</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sub-section Header */}
          <div className="flex justify-between items-end border-b border-blue-500/10 pb-2 mt-8">
            <h2 className="text-xs font-mono text-gray-400 tracking-wider">| THE SHELL</h2>
            <span className="text-xs text-gray-500">
              6 modules <span className="text-blue-400 ml-1">350 XP</span>
            </span>
          </div>

          {/* Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20 mt-10">
            {modulesArray.map((mod) => (
              <Link
                key={mod.id}
                to={`/module/${mod.slug}`}
                className="block outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
              >
                <Card
                  variant="glassCyber"
                  className="flex flex-col h-full cursor-pointer hover:border-blue-500/50 transition-all duration-300 hover:-translate-y-1"
                >
                  <CardHeader className="flex flex-row items-start justify-between pb-2 space-y-0">
                    <div className="p-2 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
                      {mod.icon}
                    </div>
                    <div className="flex items-center gap-1 text-gray-500 text-xs font-medium">
                      <SignalMedium className="w-3 h-3 text-blue-400" />
                      {mod.difficulty}
                    </div>
                  </CardHeader>

                  <CardContent variant="glassFadeMask" className="pb-4 flex-1">
                    <h3 className="text-xl font-bold text-gray-100 mb-3 group-hover:text-blue-400 transition-colors">
                      {mod.title}
                    </h3>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge
                        variant="secondary"
                        className={`text-[10px] uppercase tracking-wider ${mod.type === 'GUIDED'
                          ? 'bg-blue-500/10 text-blue-400'
                          : 'bg-purple-500/10 text-purple-400'
                          }`}
                      >
                        {mod.type}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {mod.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] px-2.5 py-1 rounded bg-gray-800/60 text-gray-400 border border-gray-700/50 font-mono tracking-tight"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="pt-4 border-t border-blue-500/10 flex justify-between items-center text-xs">
                    <span className="text-gray-500">{mod.category}</span>
                    <span className="text-blue-400 font-mono font-medium">
                      {mod.xp}
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}