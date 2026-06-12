
import { Search, ChevronDown, Zap, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ModuleCard } from './module-card';
import { useModulesList } from '../hooks/use-modules-list';
import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern";
import { BlurFade } from "@/components/ui/blur-fade";

export const ModulesList = () => {
  const {
    searchQuery,
    setSearchQuery,
    difficultyFilter,
    setDifficultyFilter,
    statusFilter,
    setStatusFilter,
    dynamicSections,
    loading,
  } = useModulesList();

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground font-mono tracking-widest text-sm uppercase">Initializing Modules...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Controls Bar */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between p-4">
        <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-transparent border-border focus-visible:ring-ring text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                {difficultyFilter}
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {["All Difficulty", "Easy", "Medium", "Hard"].map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => setDifficultyFilter(option)}
                >
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              {statusFilter}
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {["All Status", "Completed", "In Progress", "Not Started"].map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => setStatusFilter(option)}
              >
                {option}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Modules Grid */}
      <div className="space-y-12">
        {dynamicSections.map((section, sectionIdx) => (
          <BlurFade key={section.name} delay={0.1 + sectionIdx * 0.1}>
            <section className="relative">
              <div className="mb-6 flex items-center justify-between border-b border-border/30 pb-4 relative overflow-hidden">
                <div className="absolute inset-0 -z-10 opacity-15">
                  <AnimatedGridPattern
                    numSquares={30}
                    maxOpacity={0.2}
                    duration={3}
                    repeatDelay={0.5}
                    className="fill-muted stroke-border/20"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-5 w-1 rounded-full bg-foreground/70" />
                  <h2 className="text-sm font-bold tracking-[0.2em] text-foreground uppercase">
                    {section.name}
                  </h2>
                </div>
                <div className="flex items-center gap-6 text-sm font-mono">
                  <span className="text-muted-foreground">
                    {section.modules.length} BLOCKS
                  </span>
                  <span className="flex items-center gap-1.5 text-foreground/70">
                    <Zap className="h-4 w-4" />
                    {section.totalXp} XP
                  </span>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {section.modules.map((module) => (
                  <Link key={module.id} to={`/module/${module.slug}`} className="group block">
                    <ModuleCard {...module} />
                  </Link>
                ))}
              </div>
            </section>
          </BlurFade>
        ))}
      </div>

      {!loading && dynamicSections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted border border-border">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-xl font-bold tracking-widest text-foreground uppercase">No Results</h3>
          <p className="text-sm font-mono text-muted-foreground">
            No query targets matched your parameters.
          </p>
        </div>
      )}
    </div>
  );
}