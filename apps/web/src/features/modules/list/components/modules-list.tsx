
import { useEffect, useRef } from "react";
import { ChevronDown, Loader2, Search, X } from "lucide-react";
import { Link } from "react-router-dom";


import { BlurFade } from "@/components/ui/blur-fade";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

import { useModulesList } from '../hooks/use-modules-list';
import { ModuleCard } from './module-card';

export const ModulesList = () => {
  const searchInputRef = useRef<HTMLInputElement>(null);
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    difficultyFilter !== "All Difficulty" ||
    statusFilter !== "All Status";

  const handleClearFilters = () => {
    setSearchQuery("");
    setDifficultyFilter("All Difficulty");
    setStatusFilter("All Status");
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-32 gap-4" role="status" aria-live="polite">
        <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
        <p className="text-sm font-medium text-muted-foreground tracking-wide">Initializing Modules...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Controls Bar */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-border/20">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative max-w-md flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              ref={searchInputRef}
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-9 bg-transparent border-border focus-visible:ring-ring text-foreground placeholder:text-muted-foreground"
              aria-label="Search modules"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center rounded border border-border/60 bg-muted/60 px-1.5 font-mono text-xs font-medium text-muted-foreground sm:flex">
              /
            </kbd>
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

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-9 px-3 gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* Modules Grid */}
      <div className="space-y-12">
        {dynamicSections.map((section, sectionIdx) => (
          <BlurFade key={section.name} delay={0.1 + sectionIdx * 0.1}>
            <section className="relative">
              <div className="mb-6 flex items-center justify-between border-b border-border/30 pb-4 relative overflow-hidden">

                <div className="flex items-center gap-3">
                  <div className="h-5 w-1 rounded-full bg-foreground/70" />
                  <h2 className="font-mono text-xs sm:text-sm font-semibold tracking-[0.2em] text-foreground uppercase">
                    {section.name}
                  </h2>
                </div>
                <div className="flex items-center gap-6 text-xs font-mono font-medium">
                  <span className="text-muted-foreground tabular-nums uppercase">
                    {section.modules.length} Modules
                  </span>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {section.modules.map((module) => (
                  <Link
                    key={module.id}
                    to={`/module/${module.slug}`}
                    className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <ModuleCard {...module} />
                  </Link>
                ))}
              </div>
            </section>
          </BlurFade>
        ))}
      </div>

      {!loading && dynamicSections.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32" role="status">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted border border-border">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-2xl font-semibold text-foreground">No Results</h3>
          <p className="text-sm font-normal text-muted-foreground mb-6">
            No query targets matched your parameters.
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
              className="gap-2 text-xs font-medium"
            >
              <X className="size-3.5" />
              Reset filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}