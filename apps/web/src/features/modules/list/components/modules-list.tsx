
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
      {/* Page Header */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          All Modules
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          A catalog of all the hands-on Linux modules that RootCamp offers
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Left: dropdowns */}
        <div className="flex flex-shrink-0 items-center gap-3">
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

        {/* Right: search takes remaining width */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            ref={searchInputRef}
            placeholder="Search modules..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-9 bg-transparent border-border focus-visible:ring-ring text-foreground placeholder:text-muted-foreground"
            aria-label="Search modules"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center rounded border border-border/60 bg-muted/60 px-1.5 font-mono text-xs font-medium text-muted-foreground sm:flex">
            /
          </kbd>
        </div>
      </div>

      {/* Modules Grid */}
      <div className="space-y-14">
        {dynamicSections.map((section, sectionIdx) => (
          <BlurFade key={section.name} delay={0.1 + sectionIdx * 0.1}>
            <section>
              {/* Section header — only render when there are multiple sections or a meaningful name */}
              {section.name && section.name !== "ALL" && (
                <div className="flex items-center gap-4 mb-5">
                  <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase text-muted-foreground shrink-0">
                    {section.name}
                  </span>
                  <div className="h-px flex-1 bg-border/60" />
                  {section.totalXp > 0 && (
                    <span className="font-mono text-[10px] font-medium text-muted-foreground/70 shrink-0 tabular-nums">
                      {section.totalXp} XP
                    </span>
                  )}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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