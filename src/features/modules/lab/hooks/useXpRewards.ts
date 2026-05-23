import { useIncrementUserXp, useCheckModuleCompletion } from '@/features/profile/api';

export function useXpRewards(userId: string | undefined, moduleId: string | undefined) {
  const incrementXpMutation = useIncrementUserXp();
  const checkModuleCompletionMutation = useCheckModuleCompletion();

  const handleTaskCompletion = (taskId: string, xp: number | undefined) => {
    if (userId && xp && xp > 0) {
      incrementXpMutation.mutate(
        { userId, taskId },
        {
          onSuccess: (wasAwarded) => {
            if (wasAwarded) {
              const event = new CustomEvent('taskCompleted', { detail: { taskId, xp } });
              window.dispatchEvent(event);

              if (moduleId) {
                checkModuleCompletionMutation.mutate({ userId, moduleId });
              }
            }
          }
        }
      );
    }
  };

  return {
    handleTaskCompletion,
  };
}
