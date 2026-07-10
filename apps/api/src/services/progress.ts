import type { Db } from '@rootcamp/db'
import { NotFoundError } from '../lib/errors'
import { ProgressRepository, ModuleRepository, UserRepository } from '../repositories'
import { authorize } from '../authorization'
import type { AppAbility } from '../authorization'

export async function getUserTaskProgress(db: Db, userId: string) {
  const rows = await ProgressRepository.findTaskProgressByUser(db, userId)
  const progressMap: Record<string, string> = {}
  for (const row of rows) {
    progressMap[row.taskId] = row.status
  }
  return progressMap
}

export async function getUserTopicProgress(db: Db, userId: string) {
  const rows = await ProgressRepository.findTopicProgressByUser(db, userId)
  const progressMap: Record<string, string> = {}
  for (const row of rows) {
    progressMap[row.topicId] = row.status
  }
  return progressMap
}

export async function completeTask(
  db: Db,
  userId: string,
  taskId: string,
  status: 'passed' | 'failed' = 'passed',
  ability?: AppAbility
) {
  if (ability) {
    authorize(ability, 'create', {
      kind: 'TaskProgress',
      userId,
      taskId,
      status,
      completedAt: new Date(),
    } as any)
  }

  const taskRecord = await ModuleRepository.findTaskById(db, taskId)
  if (!taskRecord) {
    throw new NotFoundError('Task', taskId)
  }

  const existing = await ProgressRepository.findTaskProgress(db, userId, taskId)

  if (existing) {
    if (existing.status === 'passed') {
      return { success: false, message: 'Task already completed', awardedXp: 0 }
    }
    if (status === 'passed') {
      await ProgressRepository.updateTaskProgressStatus(db, userId, taskId, 'passed')
    } else {
      return { success: true, message: 'Task status unchanged', awardedXp: 0 }
    }
  } else {
    try {
      await ProgressRepository.insertTaskProgress(db, {
        userId,
        taskId,
        status,
      })
    } catch (e: any) {
      if (e.code === '23505') {
        return { success: false, message: 'Task already completed', awardedXp: 0 }
      }
      throw e
    }
  }

  let awardedXp = 0
  if (status === 'passed' && taskRecord.xp > 0) {
    awardedXp = taskRecord.xp
    const userRecord = await UserRepository.findById(db, userId)
    if (userRecord) {
      await UserRepository.updateById(db, userId, {
        totalXp: userRecord.totalXp + awardedXp,
      })
    }
  }

  return {
    success: true,
    message: status === 'passed' ? 'Task completed successfully' : 'Task attempt recorded',
    awardedXp,
  }
}

export async function completeTopic(
  db: Db,
  userId: string,
  topicId: string,
  ability?: AppAbility
) {
  if (ability) {
    authorize(ability, 'create', {
      kind: 'TopicProgress',
      userId,
      topicId,
      status: 'completed',
      completedAt: new Date(),
    } as any)
  }

  const topicTasks = await ProgressRepository.findTasksByTopicId(db, topicId)

  if (topicTasks.length > 0) {
    const topicTaskIds = topicTasks.map((t) => t.id)
    const passedTasks = await ProgressRepository.findPassedTaskProgressInTaskIds(
      db,
      userId,
      topicTaskIds
    )

    const passedTaskIds = new Set(passedTasks.map((pt) => pt.taskId))
    const allTasksPassed = topicTasks.every((t) => passedTaskIds.has(t.id))

    if (!allTasksPassed) {
      return { success: false, message: 'Not all tasks are completed in this topic' }
    }
  }

  try {
    await ProgressRepository.insertTopicProgress(db, {
      userId,
      topicId,
      status: 'completed',
    })
  } catch (e: any) {
    if (e.code === '23505') {
      return { success: false, message: 'Topic already completed' }
    }
    throw e
  }

  const topicRecord = await ModuleRepository.findTopicById(db, topicId)

  let awardedXp = 0
  if (topicRecord && topicRecord.xpReward && topicRecord.xpReward > 0) {
    awardedXp = topicRecord.xpReward
    const userRecord = await UserRepository.findById(db, userId)
    if (userRecord) {
      await UserRepository.updateById(db, userId, {
        totalXp: userRecord.totalXp + awardedXp,
      })
    }
  }

  if (topicRecord && topicRecord.moduleId) {
    const moduleId = topicRecord.moduleId
    const moduleTopics = await ProgressRepository.findTopicsByModuleId(db, moduleId)
    const moduleTopicIds = moduleTopics.map((t) => t.id)

    const completedTopics = await ProgressRepository.findCompletedTopicProgressInTopicIds(
      db,
      userId,
      moduleTopicIds
    )

    const completedTopicIds = new Set(completedTopics.map((ct) => ct.topicId))
    const allTopicsCompleted = moduleTopics.every((t) => completedTopicIds.has(t.id))

    if (allTopicsCompleted && moduleTopics.length > 0) {
      const userRecord = await UserRepository.findById(db, userId)
      if (userRecord) {
        await UserRepository.updateById(db, userId, {
          modulesCompleted: userRecord.modulesCompleted + 1,
        })
      }
    }
  }

  return { success: true, message: 'Topic completed successfully', awardedXp }
}
