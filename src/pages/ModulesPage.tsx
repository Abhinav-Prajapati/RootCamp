"use client"

import { useState, useEffect } from "react"
import { Search, ChevronDown, Zap, Loader2 } from "lucide-react"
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
import { fetchPublishedModules } from '@/lib/api'
import { Link } from "react-router-dom"
import type { ModuleData } from "@/lib/types"

export default function ModulesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All Difficulty")
  const [statusFilter, setStatusFilter] = useState<string>("All Status")

  const [dbModules, setDbModules] = useState<ModuleData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadModules() {
      try {
        const data = await fetchPublishedModules()
        setDbModules(data)
      } catch (err) {
        console.error("Failed to load modules", err)
      } finally {
        setLoading(false)
      }
    }
    loadModules()
  }, [])

  // Map db rows to component props
  const allModules = dbModules.map(mod => ({
    ...mod,
    title: mod.title,
    category: mod.category || "Unknown",
    difficulty: (mod.difficulty || "Easy") as "Easy" | "Medium" | "Hard",
    type: (mod.type || "GUIDED") as "GUIDED" | "CHALLENGE" | "PROJECT",
    tags: mod.tags || [],
    xp: mod.xp_reward || 0,
    progress: 0, // TODO: Fetch from actual user progression
    icon: (mod.icon || (mod.category?.toLowerCase() === 'networking' ? 'network'
      : mod.category?.toLowerCase() === 'databases' ? 'database'
        : 'code')) as any,
    section: (mod.section || mod.category || "THE SHELL").toUpperCase()
  }))

  const filteredModules = allModules.filter((module) => {
    const matchesSearch = module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesDifficulty = difficultyFilter === "All Difficulty" || module.difficulty === difficultyFilter

    const matchesStatus = statusFilter === "All Status" ||
      (statusFilter === "Completed" && module.progress === 100) ||
      (statusFilter === "In Progress" && module.progress !== undefined && module.progress > 0 && module.progress < 100) ||
      (statusFilter === "Not Started" && (module.progress === undefined || module.progress === 0))

    return matchesSearch && matchesDifficulty && matchesStatus
  })

  // Extract unique sections dynamically from the data
  const dynamicSections = Array.from(new Set(allModules.map(m => m.section))).map(sectionName => ({
    name: sectionName,
    modules: filteredModules.filter(m => m.section === sectionName),
    totalXp: allModules.filter(m => m.section === sectionName).reduce((sum, m) => sum + m.xp, 0)
  })).filter(section => section.modules.length > 0)

  return (
    <div className="min-h-screen bg-background">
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
        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground text-sm">Loading modules...</p>
          </div>
        ) : (
          <div className="space-y-10">
            {dynamicSections.map((section) => (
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
                    <Link key={module.id} to={`/module/${module.slug}`}>
                      <ModuleCard {...module} />
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && dynamicSections.length === 0 && (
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