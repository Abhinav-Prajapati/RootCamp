import { eq, and, inArray } from 'drizzle-orm'
import type { Db } from '@rootcamp/db'
import { taskProgress, topicProgress, topics, tasks } from '@rootcamp/db'

export const ProgressRepository = {
  async findTaskProgressByUser(db: Db, userId: string) {
    return await db.query.taskProgress.findMany({
      where: eq(taskProgress.userId, userId),
    })
  },

  async findTopicProgressByUser(db: Db, userId: string) {
    return await db.query.topicProgress.findMany({
      where: eq(topicProgress.userId, userId),
    })
  },

  async findTaskProgress(db: Db, userId: string, taskId: string) {
    return await db.query.taskProgress.findFirst({
      where: and(eq(taskProgress.userId, userId), eq(taskProgress.taskId, taskId)),
    })
  },

  async insertTaskProgress(db: Db, values: typeof taskProgress.$inferInsert) {
    await db.insert(taskProgress).values(values)
  },

  async updateTaskProgressStatus(
    db: Db,
    userId: string,
    taskId: string,
    status: 'passed' | 'failed'
  ) {
    await db
      .update(taskProgress)
      .set({
        status,
        completedAt: new Date(),
      })
      .where(and(eq(taskProgress.userId, userId), eq(taskProgress.taskId, taskId)))
  },

  async findPassedTaskProgressInTaskIds(db: Db, userId: string, taskIds: string[]) {
    if (taskIds.length === 0) return []
    return await db.query.taskProgress.findMany({
      where: and(
        eq(taskProgress.userId, userId),
        eq(taskProgress.status, 'passed'),
        inArray(taskProgress.taskId, taskIds)
      ),
    })
  },

  async findTopicProgress(db: Db, userId: string, topicId: string) {
    return await db.query.topicProgress.findFirst({
      where: and(eq(topicProgress.userId, userId), eq(topicProgress.topicId, topicId)),
    })
  },

  async insertTopicProgress(db: Db, values: typeof topicProgress.$inferInsert) {
    await db.insert(topicProgress).values(values)
  },

  async findCompletedTopicProgressInTopicIds(db: Db, userId: string, topicIds: string[]) {
    if (topicIds.length === 0) return []
    return await db.query.topicProgress.findMany({
      where: and(
        eq(topicProgress.userId, userId),
        eq(topicProgress.status, 'completed'),
        inArray(topicProgress.topicId, topicIds)
      ),
    })
  },

  async findTopicsByModuleId(db: Db, moduleId: string) {
    return await db.query.topics.findMany({
      where: eq(topics.moduleId, moduleId),
    })
  },

  async findTasksByTopicId(db: Db, topicId: string) {
    return await db.query.tasks.findMany({
      where: eq(tasks.topicId, topicId),
    })
  },
}
