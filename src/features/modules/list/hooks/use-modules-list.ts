import { useState, useMemo } from "react";
import { useAuth } from "@/providers/auth";
import { usePublishedModules, useUserProgress } from "../../api";

export function useModulesList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All Difficulty");
  const [statusFilter, setStatusFilter] = useState<string>("All Status");

  const { user } = useAuth();
  const { data: dbModules = [], isLoading: loading } = usePublishedModules();
  const { data: userProgress = {} } = useUserProgress({ userId: user?.id });

  const allModules = useMemo(() => {
    return dbModules.map(mod => {
      let completedTasks = 0;
      let totalTasks = 0;
      
      if (mod.topics) {
        mod.topics.forEach((topic: any) => {
          if (topic.tasks) {
            topic.tasks.forEach((task: any) => {
              totalTasks++;
              if (userProgress[task.id] === 'passed') {
                completedTasks++;
              }
            });
          }
        });
      }

      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      return {
        ...mod,
        title: mod.title,
        category: mod.category || "Unknown",
        difficulty: (mod.difficulty || "Easy") as "Easy" | "Medium" | "Hard",
        type: (mod.type || "GUIDED") as "GUIDED" | "CHALLENGE" | "PROJECT",
        tags: mod.tags || [],
        xp: mod.xp_reward || 0,
        progress,
        icon: (mod.icon || (mod.category?.toLowerCase() === 'networking' ? 'network'
          : mod.category?.toLowerCase() === 'databases' ? 'database'
            : 'code')) as any,
        section: (mod.section || mod.category || "THE SHELL").toUpperCase()
      };
    });
  }, [dbModules, userProgress]);

  const filteredModules = useMemo(() => {
    return allModules.filter((module) => {
      const matchesSearch = module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        module.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDifficulty = difficultyFilter === "All Difficulty" || module.difficulty === difficultyFilter;

      const matchesStatus = statusFilter === "All Status" ||
        (statusFilter === "Completed" && module.progress === 100) ||
        (statusFilter === "In Progress" && module.progress !== undefined && module.progress > 0 && module.progress < 100) ||
        (statusFilter === "Not Started" && (module.progress === undefined || module.progress === 0));

      return matchesSearch && matchesDifficulty && matchesStatus;
    });
  }, [allModules, searchQuery, difficultyFilter, statusFilter]);

  const dynamicSections = useMemo(() => {
    return Array.from(new Set(allModules.map(m => m.section))).map(sectionName => ({
      name: sectionName,
      modules: filteredModules.filter(m => m.section === sectionName),
      totalXp: allModules.filter(m => m.section === sectionName).reduce((sum, m) => sum + m.xp, 0)
    })).filter(section => section.modules.length > 0);
  }, [allModules, filteredModules]);

  return {
    searchQuery,
    setSearchQuery,
    difficultyFilter,
    setDifficultyFilter,
    statusFilter,
    setStatusFilter,
    dynamicSections,
    loading,
  };
}
