"use client"

import { useState } from "react"
import { Search, ChevronDown, Zap } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { ModuleCard } from "@/components/module-card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// TODO: Uncomment to use real data from database
// import { fetchPublishedModules } from '@/lib/api';

const modules = [
  {
    title: "Files and Folders",
    category: "Linux",
    difficulty: "Easy" as const,
    type: "GUIDED" as const,
    tags: ["fs", "navigation"],
    xp: 50,
    progress: 100,
    icon: "file" as const,
    section: "THE SHELL",
  },
  {
    title: "Basic Shell Commands",
    category: "Linux",
    difficulty: "Easy" as const,
    type: "GUIDED" as const,
    tags: ["cli", "basics"],
    xp: 50,
    progress: 75,
    icon: "code" as const,
    section: "THE SHELL",
  },
  {
    title: "Permissions & Ownership",
    category: "Linux",
    difficulty: "Medium" as const,
    type: "CHALLENGE" as const,
    tags: ["chmod", "chown", "security"],
    xp: 75,
    progress: 0,
    icon: "shield" as const,
    section: "THE SHELL",
  },
  {
    title: "Process Management",
    category: "Linux",
    difficulty: "Medium" as const,
    type: "GUIDED" as const,
    tags: ["ps", "top", "kill"],
    xp: 75,
    icon: "server" as const,
    section: "THE SHELL",
  },
  {
    title: "Shell Scripting Basics",
    category: "Linux",
    difficulty: "Medium" as const,
    type: "PROJECT" as const,
    tags: ["bash", "automation"],
    xp: 100,
    icon: "code" as const,
    section: "THE SHELL",
  },
  {
    title: "Environment Variables",
    category: "Linux",
    difficulty: "Easy" as const,
    type: "GUIDED" as const,
    tags: ["env", "export", "path"],
    xp: 50,
    icon: "file" as const,
    section: "THE SHELL",
  },
  {
    title: "Network Fundamentals",
    category: "Networking",
    difficulty: "Medium" as const,
    type: "GUIDED" as const,
    tags: ["tcp", "ip", "dns"],
    xp: 75,
    icon: "network" as const,
    section: "NETWORKING",
  },
  {
    title: "SSH Configuration",
    category: "Networking",
    difficulty: "Medium" as const,
    type: "CHALLENGE" as const,
    tags: ["ssh", "keys", "remote"],
    xp: 100,
    icon: "shield" as const,
    section: "NETWORKING",
  },
  {
    title: "Firewall Management",
    category: "Networking",
    difficulty: "Hard" as const,
    type: "PROJECT" as const,
    tags: ["iptables", "ufw", "security"],
    xp: 150,
    icon: "shield" as const,
    section: "NETWORKING",
  },
  {
    title: "Database Basics",
    category: "Databases",
    difficulty: "Easy" as const,
    type: "GUIDED" as const,
    tags: ["sql", "mysql", "queries"],
    xp: 50,
    icon: "database" as const,
    section: "DATABASES",
  },
  {
    title: "Database Administration",
    category: "Databases",
    difficulty: "Hard" as const,
    type: "PROJECT" as const,
    tags: ["backup", "restore", "optimization"],
    xp: 150,
    icon: "database" as const,
    section: "DATABASES",
  },
]

const sections = [
  { name: "THE SHELL", moduleCount: 6, totalXp: 400 },
  { name: "NETWORKING", moduleCount: 3, totalXp: 325 },
  { name: "DATABASES", moduleCount: 2, totalXp: 200 },
]

export default function ModulesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All Difficulty")
  const [statusFilter, setStatusFilter] = useState<string>("All Status")

  const filteredModules = modules.filter((module) => {
    const matchesSearch = module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesDifficulty = difficultyFilter === "All Difficulty" || module.difficulty === difficultyFilter

    const matchesStatus = statusFilter === "All Status" ||
      (statusFilter === "Completed" && module.progress === 100) ||
      (statusFilter === "In Progress" && module.progress !== undefined && module.progress > 0 && module.progress < 100) ||
      (statusFilter === "Not Started" && (module.progress === undefined || module.progress === 0))

    return matchesSearch && matchesDifficulty && matchesStatus
  })

  const groupedModules = sections.map((section) => ({
    ...section,
    modules: filteredModules.filter((m) => m.section === section.name),
  })).filter((section) => section.modules.length > 0)

  return (
    <div className="min-h-screen bg-background font-poppins">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search modules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Difficulty Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-between sm:w-auto">
                  {difficultyFilter}
                  <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {["All Difficulty", "Easy", "Medium", "Hard"].map((option) => (
                  <DropdownMenuItem
                    key={option}
                    onClick={() => setDifficultyFilter(option)}
                    className="cursor-pointer"
                  >
                    {option}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-between sm:w-auto">
                {statusFilter}
                <ChevronDown className="ml-2 h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["All Status", "Completed", "In Progress", "Not Started"].map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => setStatusFilter(option)}
                  className="cursor-pointer"
                >
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Module Sections */}
        <div className="space-y-10">
          {groupedModules.map((section) => (
            <section key={section.name}>
              {/* Section Header */}
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-5 w-1 rounded-full bg-foreground" />
                  <h2 className="text-sm font-semibold tracking-widest text-muted-foreground">
                    {section.name}
                  </h2>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-muted-foreground">
                    {section.modules.length} modules
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-foreground">
                    <Zap className="h-4 w-4" />
                    {section.totalXp} XP
                  </span>
                </div>
              </div>

              {/* Module Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {section.modules.map((module) => (
                  <ModuleCard key={module.title} {...module} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Empty State */}
        {groupedModules.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Search className="h-7 w-7 text-muted-foreground" />
            </div>
            <h3 className="mb-1 text-lg font-semibold">No modules found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </main>
    </div>
  )
}