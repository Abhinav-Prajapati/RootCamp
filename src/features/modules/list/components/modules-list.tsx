import { useState } from "react";
import { Search, ChevronDown, Zap, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { usePublishedModules } from '../../api';
import { ModuleCard } from './module-card';

export const ModulesList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All Difficulty");
  const [statusFilter, setStatusFilter] = useState<string>("All Status");

  const { data: dbModules = [], isLoading: loading } = usePublishedModules();

  const allModules = dbModules.map(mod => ({
    ...mod,
    title: mod.title,
    category: mod.category || "Unknown",
    difficulty: (mod.difficulty || "Easy") as "Easy" | "Medium" | "Hard",
    type: (mod.type || "GUIDED") as "GUIDED" | "CHALLENGE" | "PROJECT",
    tags: mod.tags || [],
    xp: mod.xp_reward || 0,
    progress: 0,
    icon: (mod.icon || (mod.category?.toLowerCase() === 'networking' ? 'network'
      : mod.category?.toLowerCase() === 'databases' ? 'database'
        : 'code')) as any,
    section: (mod.section || mod.category || "THE SHELL").toUpperCase()
  }));

  const filteredModules = allModules.filter((module) => {
    const matchesSearch = module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDifficulty = difficultyFilter === "All Difficulty" || module.difficulty === difficultyFilter;

    const matchesStatus = statusFilter === "All Status" ||
      (statusFilter === "Completed" && module.progress === 100) ||
      (statusFilter === "In Progress" && module.progress !== undefined && module.progress > 0 && module.progress < 100) ||
      (statusFilter === "Not Started" && (module.progress === undefined || module.progress === 0));

    return matchesSearch && matchesDifficulty && matchesStatus;
  });

  const dynamicSections = Array.from(new Set(allModules.map(m => m.section))).map(sectionName => ({
    name: sectionName,
    modules: filteredModules.filter(m => m.section === sectionName),
    totalXp: allModules.filter(m => m.section === sectionName).reduce((sum, m) => sum + m.xp, 0)
  })).filter(section => section.modules.length > 0);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary drop-shadow-primary" />
        <p className="text-primary/70 font-mono tracking-widest text-sm uppercase">Initializing Modules...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Controls Bar */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-4 bg-primary/5 border border-primary/20 backdrop-blur-md rounded-xl shadow-[0_0_15px_rgba(var(--color-primary),0.1)]">
        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/50" />
            <Input
              placeholder="Query database..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-transparent border-primary/30 focus-visible:ring-primary/50 text-primary placeholder:text-primary/30"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="accent" className="w-full justify-between sm:w-auto bg-transparent border-primary/30 hover:bg-primary/10 hover:text-primary text-foreground/80">
                {difficultyFilter}
                <ChevronDown className="ml-2 h-4 w-4 text-primary/70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-background/95 border-primary/30 backdrop-blur-lg">
              {["All Difficulty", "Easy", "Medium", "Hard"].map((option) => (
                <DropdownMenuItem key={option} onClick={() => setDifficultyFilter(option)} className="cursor-pointer focus:bg-primary/20 focus:text-primary">
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" className="w-full justify-between sm:w-auto bg-transparent border-primary/30 hover:bg-primary/10 hover:text-primary text-foreground/80">
              {statusFilter}
              <ChevronDown className="ml-2 h-4 w-4 text-primary/70" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-background/95 border-primary/30 backdrop-blur-lg">
            {["All Status", "Completed", "In Progress", "Not Started"].map((option) => (
              <DropdownMenuItem key={option} onClick={() => setStatusFilter(option)} className="cursor-pointer focus:bg-primary/20 focus:text-primary">
                {option}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Modules Grid */}
      <div className="space-y-12">
        {dynamicSections.map((section) => (
          <section key={section.name} className="relative">
            <div className="mb-6 flex items-center justify-between border-b border-primary/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-5 w-1 rounded-full bg-primary shadow-[0_0_10px_var(--color-primary)]" />
                <h2 className="text-sm font-bold tracking-[0.2em] text-primary text-shadow-sm text-shadow-primary uppercase">
                  {section.name}
                </h2>
              </div>
              <div className="flex items-center gap-6 text-sm font-mono">
                <span className="text-foreground/50">
                  {section.modules.length} BLOCKS
                </span>
                <span className="flex items-center gap-1.5 text-accent text-shadow-sm text-shadow-accent">
                  <Zap className="h-4 w-4 fill-accent/20" />
                  {section.totalXp} XP
                </span>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {section.modules.map((module) => (
                <Link key={module.id} to={`/module/${module.slug}`} className="group block transition-transform hover:-translate-y-1">
                  <ModuleCard {...module} />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {!loading && dynamicSections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/5 border border-primary/20 shadow-[0_0_20px_rgba(var(--color-primary),0.1)]">
            <Search className="h-8 w-8 text-primary/50" />
          </div>
          <h3 className="mb-2 text-xl font-bold tracking-widest text-primary uppercase">System Empty</h3>
          <p className="text-sm font-mono text-foreground/50">
            No query targets matched your parameters.
          </p>
        </div>
      )}
    </div>
  );
}