import { eq, and, inArray } from 'drizzle-orm';
import type { Db } from '@rootcamp/db';
import { user, topics, tasks, taskProgress, topicProgress } from '@rootcamp/db';
import { NotFoundError } from '../lib/errors';

/**
 * Returns a map of { taskId: status } for the given user.
 */
export async function getUserTaskProgress(db: Db, userId: string) {
  const rows = await db.query.taskProgress.findMany({
    where: eq(taskProgress.userId, userId),
  });

  const progressMap: Record<string, string> = {};
  for (const row of rows) {
    progressMap[row.taskId] = row.status;
  }
  return progressMap;
}

/**
 * Returns a map of { topicId: status } for the given user.
 */
export async function getUserTopicProgress(db: Db, userId: string) {
  const rows = await db.query.topicProgress.findMany({
    where: eq(topicProgress.userId, userId),
  });

  const progressMap: Record<string, string> = {};
  for (const row of rows) {
    progressMap[row.topicId] = row.status;
  }
  return progressMap;
}

/**
 * Handles completing (or failing) a task, updating task_progress, and awarding XP exactly once.
 * Uses sequential queries (neon-http doesn't support transactions).
 * Idempotency is ensured by the composite PK and checking existing records.
 */
export async function completeTask(db: Db, userId: string, taskId: string, status: 'passed' | 'failed' = 'passed') {
  // 1. Check if the task exists and get its XP
  const taskRecord = await db.query.tasks.findFirst({
    where: eq(tasks.id, taskId),
  });

  if (!taskRecord) {
    throw new NotFoundError('Task', taskId);
  }

  // 2. Check if user already has a progress record for this task
  const existing = await db.query.taskProgress.findFirst({
    where: and(
      eq(taskProgress.userId, userId),
      eq(taskProgress.taskId, taskId),
    ),
  });

  if (existing) {
    // If already passed, don't allow overwriting
    if (existing.status === 'passed') {
      return { success: false, message: 'Task already completed', awardedXp: 0 };
    }
    // If previously failed and now passing, update the record
    if (status === 'passed') {
      await db.update(taskProgress).set({
        status: 'passed',
        completedAt: new Date(),
      }).where(and(
        eq(taskProgress.userId, userId),
        eq(taskProgress.taskId, taskId),
      ));
    } else {
      // Already failed, re-recording failure
      return { success: true, message: 'Task status unchanged', awardedXp: 0 };
    }
  } else {
    // 3. Insert new progress record
    try {
      await db.insert(taskProgress).values({
        userId,
        taskId,
        status,
      });
    } catch (e: any) {
      // Handle race condition: composite PK prevents duplicates
      if (e.code === '23505') {
        return { success: false, message: 'Task already completed', awardedXp: 0 };
      }
      throw e;
    }
  }

  // 4. Award XP only on pass
  let awardedXp = 0;
  if (status === 'passed' && taskRecord.xp > 0) {
    awardedXp = taskRecord.xp;
    const userRecord = await db.query.user.findFirst({
      where: eq(user.id, userId),
    });

    if (userRecord) {
      await db.update(user).set({
        totalXp: userRecord.totalXp + awardedXp,
      }).where(eq(user.id, userId));
    }
  }

  return { success: true, message: status === 'passed' ? 'Task completed successfully' : 'Task attempt recorded', awardedXp };
}

/**
 * Handles completing a topic. Only succeeds if all tasks are passed.
 * Awards topic XP and triggers module completion check.
 * Uses sequential queries (neon-http doesn't support transactions).
 */
export async function completeTopic(db: Db, userId: string, topicId: string) {
  // 1. Get all tasks for this specific topic
  const topicTasks = await db.query.tasks.findMany({
    where: eq(tasks.topicId, topicId),
  });

  if (topicTasks.length > 0) {
    // 2. Get only the passed progress records for these specific task IDs
    const topicTaskIds = topicTasks.map((t) => t.id);
    const passedTasks = await db.query.taskProgress.findMany({
      where: and(
        eq(taskProgress.userId, userId),
        eq(taskProgress.status, 'passed'),
        inArray(taskProgress.taskId, topicTaskIds),
      ),
    });

    const passedTaskIds = new Set(passedTasks.map((pt) => pt.taskId));
    const allTasksPassed = topicTasks.every((t) => passedTaskIds.has(t.id));

    if (!allTasksPassed) {
      return { success: false, message: 'Not all tasks are completed in this topic' };
    }
  }

  // 3. Try inserting the topic progress (idempotent via PK)
  try {
    await db.insert(topicProgress).values({
      userId,
      topicId,
      status: 'completed',
    });
  } catch (e: any) {
    if (e.code === '23505') {
      return { success: false, message: 'Topic already completed' };
    }
    throw e;
  }

  // 4. Get topic record for XP and module info
  const topicRecord = await db.query.topics.findFirst({
    where: eq(topics.id, topicId),
  });

  // 5. Award topic XP
  let awardedXp = 0;
  if (topicRecord && topicRecord.xpReward && topicRecord.xpReward > 0) {
    awardedXp = topicRecord.xpReward;
    const userRecord = await db.query.user.findFirst({
      where: eq(user.id, userId),
    });

    if (userRecord) {
      await db.update(user).set({
        totalXp: userRecord.totalXp + awardedXp,
      }).where(eq(user.id, userId));
    }
  }

  // 6. Check Module Completion — scoped to this module's topics only
  if (topicRecord && topicRecord.moduleId) {
    const moduleId = topicRecord.moduleId;
    const moduleTopics = await db.query.topics.findMany({
      where: eq(topics.moduleId, moduleId),
    });

    const moduleTopicIds = moduleTopics.map((t) => t.id);
    const completedTopics = await db.query.topicProgress.findMany({
      where: and(
        eq(topicProgress.userId, userId),
        eq(topicProgress.status, 'completed'),
        inArray(topicProgress.topicId, moduleTopicIds),
      ),
    });

    const completedTopicIds = new Set(completedTopics.map((ct) => ct.topicId));
    const allTopicsCompleted = moduleTopics.every((t) => completedTopicIds.has(t.id));

    if (allTopicsCompleted && moduleTopics.length > 0) {
      const userRecord = await db.query.user.findFirst({
        where: eq(user.id, userId),
      });

      if (userRecord) {
        await db.update(user).set({
          modulesCompleted: userRecord.modulesCompleted + 1,
        }).where(eq(user.id, userId));
      }
    }
  }

  return { success: true, message: 'Topic completed successfully', awardedXp };
}
