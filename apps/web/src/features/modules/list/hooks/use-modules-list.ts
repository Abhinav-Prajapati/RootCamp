import { useMemo,useState } from "react";

import { useAuth } from "@/providers/auth";

import { type ModuleWithCreator,usePublishedModules, useUserProgress } from "../../api";

export function useModulesList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All Difficulty");
  const [statusFilter, setStatusFilter] = useState<string>("All Status");

  const { user } = useAuth();
  const { data: dbModules = [], isLoading: loading } = usePublishedModules();
  const { data: userProgress = {} } = useUserProgress({ userId: user?.id });

  const allModules = useMemo(() => {
    return dbModules.map((mod: ModuleWithCreator) => {
      let completedTasks = 0;
      let totalTasks = 0;
      let totalXp = mod.xpReward || 0;

      if (mod.topics) {
        mod.topics.forEach((topic: any) => {
          totalXp += topic.xpReward || 0;
          if (topic.tasks) {
            topic.tasks.forEach((task: any) => {
              totalTasks++;
              totalXp += task.xp || 0;
              if (userProgress[task.id] === 'passed') {
                completedTasks++;
              }
            });
          }
        });
      }

      const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      const creatorName = mod.author?.name || null;

      return {
        ...mod,
        title: mod.title,
        category: mod.category || "Unknown",
        difficulty: (mod.difficulty || "Easy") as "Easy" | "Medium" | "Hard",
        type: (mod.type || "GUIDED") as "GUIDED" | "CHALLENGE" | "PROJECT",
        tags: mod.tags || [],
        xp: totalXp,
        progress,
        icon: (mod.icon || (mod.category?.toLowerCase() === 'networking' ? 'network'
          : mod.category?.toLowerCase() === 'databases' ? 'database'
            : 'code')) as any,
        section: (mod.section || mod.category || "THE SHELL").toUpperCase(),
        creatorName,
      };
    });
  }, [dbModules, userProgress]);

  const filteredModules = useMemo(() => {
    return allModules.filter((module) => {
      const matchesSearch = module.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        module.tags.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDifficulty = difficultyFilter === "All Difficulty" || module.difficulty === difficultyFilter;

      const matchesStatus = statusFilter === "All Status" ||
        (statusFilter === "Completed" && module.progress === 100) ||
        (statusFilter === "In Progress" && module.progress !== undefined && module.progress > 0 && module.progress < 100) ||
        (statusFilter === "Not Started" && (module.progress === undefined || module.progress === 0));

      return matchesSearch && matchesDifficulty && matchesStatus;
    });
  }, [allModules, searchQuery, difficultyFilter, statusFilter]);

  const dynamicSections = useMemo(() => {
    const sectionsMap = new Map<string, { name: string, modules: typeof filteredModules, totalXp: number }>();

    // First pass: aggregate totalXp per section from allModules
    const totalXpMap = new Map<string, number>();
    for (const m of allModules) {
      totalXpMap.set(m.section, (totalXpMap.get(m.section) || 0) + m.xp);
    }

    // Second pass: group filteredModules by section
    for (const m of filteredModules) {
      if (!sectionsMap.has(m.section)) {
        sectionsMap.set(m.section, {
          name: m.section,
          modules: [],
          totalXp: totalXpMap.get(m.section) || 0
        });
      }
      sectionsMap.get(m.section)!.modules.push(m);
    }

    return Array.from(sectionsMap.values());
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
