import { generateId, generatePrefixedId } from '../lib/id'
import type { Db } from '@rootcamp/db'
import type { ModulePayload } from '../schemas/modules'
import { NotFoundError } from '../lib/errors'
import { ModuleRepository } from '../repositories'
import { authorize } from '../authorization'
import type { AppAbility } from '../authorization'

function sanitizeModuleSummary(mod: any) {
  return {
    ...mod,
    topics: (mod.topics || []).map((topic: any) => ({
      id: topic.id,
      moduleId: topic.moduleId,
      title: topic.title,
      orderIndex: topic.orderIndex,
      xpReward: topic.xpReward,
      tasks: (topic.tasks || []).map((task: any) => ({
        id: task.id,
        topicId: task.topicId,
        title: task.title,
        orderIndex: task.orderIndex,
        xp: task.xp,
        isCtf: task.isCtf,
      })),
    })),
  }
}

function sanitizeModuleForRead(mod: any, canEdit: boolean) {
  if (canEdit) return mod
  return {
    ...mod,
    topics: (mod.topics || []).map((topic: any) => ({
      ...topic,
      tasks: (topic.tasks || []).map((task: any) => {
        const { solution, ...rest } = task
        return rest
      }),
    })),
  }
}

export async function getAllModules(db: Db, ability?: AppAbility) {
  const mods = await ModuleRepository.findAll(db, { publishedOnly: false })
  const filtered = ability
    ? mods.filter((mod) => ability.can('read', { ...mod, kind: 'Module' }))
    : mods
  return filtered.map(sanitizeModuleSummary)
}

export async function getPublishedModules(db: Db) {
  const mods = await ModuleRepository.findAll(db, { publishedOnly: true })
  return mods.map(sanitizeModuleSummary)
}

export async function getModuleBySlug(db: Db, slug: string, ability?: AppAbility) {
  const result = await ModuleRepository.findBySlugWithDetails(db, slug)
  if (!result) return null
  if (ability) {
    authorize(ability, 'read', { ...result, kind: 'Module' })
  }
  const canEdit = !!ability && ability.can('update', { ...result, kind: 'Module' })
  return sanitizeModuleForRead(result, canEdit)
}

export async function getModuleById(db: Db, id: string, ability?: AppAbility) {
  const mod = await ModuleRepository.findModuleById(db, id)
  if (!mod) return null
  if (ability) {
    authorize(ability, 'read', { ...mod, kind: 'Module' })
  }
  return mod
}

export async function getTopicById(db: Db, id: string, ability?: AppAbility) {
  const topic = await ModuleRepository.findTopicById(db, id)
  if (!topic) return null
  if (ability) {
    authorize(ability, 'read', { ...topic, kind: 'Topic' })
  }
  return topic
}

export async function getTaskById(db: Db, id: string, ability?: AppAbility) {
  const task = await ModuleRepository.findTaskById(db, id)
  if (!task) return null
  if (ability) {
    authorize(ability, 'read', { ...task, kind: 'Task' })
  }
  return task
}

export async function createDraftModule(db: Db, userId: string, ability?: AppAbility) {
  if (ability) {
    authorize(ability, 'create', 'Module')
  }

  const nano = generateId(10)
  const newId = `module_${nano}`
  const slug = `new-module-${nano}`

  const insertedModule = await ModuleRepository.insertModule(db, {
    id: newId,
    slug: slug,
    title: 'New Unnamed Mission',
    difficulty: 'Easy',
    type: 'GUIDED',
    createdBy: userId,
  })

  const topicId = generatePrefixedId('topic', 10)
  const insertedTopic = await ModuleRepository.insertTopic(db, {
    id: topicId,
    moduleId: newId,
    title: 'Introduction',
    content: '',
    orderIndex: 0,
    addTerminalByDefault: true,
    xpReward: 0,
    createdBy: userId,
  })

  return { ...insertedModule, topics: [{ ...insertedTopic, tasks: [] }] }
}

export async function deleteModule(db: Db, id: string, ability?: AppAbility) {
  const mod = await ModuleRepository.findModuleById(db, id)
  if (!mod) throw new NotFoundError('Module', id)
  if (ability) {
    authorize(ability, 'delete', { ...mod, kind: 'Module' })
  }
  await ModuleRepository.deleteModule(db, id)
  return { success: true }
}

export async function deleteTopic(db: Db, id: string, ability?: AppAbility) {
  const topic = await ModuleRepository.findTopicById(db, id)
  if (!topic) throw new NotFoundError('Topic', id)
  if (ability) {
    authorize(ability, 'delete', { ...topic, kind: 'Topic' })
  }
  await ModuleRepository.deleteTopic(db, id)
  return { success: true }
}

export async function deleteTask(db: Db, id: string, ability?: AppAbility) {
  const task = await ModuleRepository.findTaskById(db, id)
  if (!task) throw new NotFoundError('Task', id)
  const topic = await ModuleRepository.findTopicById(db, task.topicId)
  if (!topic) throw new NotFoundError('Topic', task.topicId)
  if (ability) {
    authorize(ability, 'update', { ...topic, kind: 'Topic' })
  }
  await ModuleRepository.deleteTask(db, id)
  return { success: true }
}

export async function saveModuleFull(
  db: Db,
  userId: string,
  modPayload: ModulePayload,
  ability?: AppAbility
) {
  if (ability) {
    const existingMod = await ModuleRepository.findModuleById(db, modPayload.id)
    if (existingMod) {
      authorize(ability, 'update', { ...existingMod, kind: 'Module' })
    } else {
      authorize(ability, 'create', 'Module')
    }
  }

  // TODO: add dedicatd column in db for xp and remove this later
  const totalXpReward =

    (modPayload.xpReward || 0) +
    (modPayload.topics || []).reduce((acc, t) => {
      const topicXp = t.xpReward || 0
      const tasksXp = (t.tasks || []).reduce((tAcc, tsk) => tAcc + (tsk.xp || 0), 0)
      return acc + topicXp + tasksXp
    }, 0)

  await ModuleRepository.upsertModule(db, {
    id: modPayload.id,
    slug: modPayload.slug,
    title: modPayload.title,
    difficulty: modPayload.difficulty,
    type: modPayload.type,
    category: modPayload.category,
    isPublished: modPayload.isPublished,
    xpReward: totalXpReward,
    themeColor: modPayload.themeColor,
    imageUrl: modPayload.imageUrl,
    icon: modPayload.icon,
    section: modPayload.section,
    tags: modPayload.tags,
    updatedBy: userId,
  })

  const existingTopics = await ModuleRepository.findTopicsByModuleId(db, modPayload.id)

  const existingTopicIds = existingTopics.map((t) => t.id)
  const existingTaskIds = existingTopics.flatMap((t) => t.tasks.map((tsk) => tsk.id))

  const incomingTopics = modPayload.topics
  const incomingTopicIds = incomingTopics.map((t) => t.id)
  const incomingTaskIds = incomingTopics.flatMap((t) => t.tasks.map((tsk) => tsk.id))

  const topicsToDelete = existingTopicIds.filter((id) => !incomingTopicIds.includes(id))
  const tasksToDelete = existingTaskIds.filter((id) => !incomingTaskIds.includes(id))

  if (tasksToDelete.length > 0) {
    await ModuleRepository.deleteTasksByIds(db, tasksToDelete)
  }
  if (topicsToDelete.length > 0) {
    await ModuleRepository.deleteTopicsByIds(db, topicsToDelete)
  }

  if (incomingTopics.length > 0) {
    await Promise.all(
      incomingTopics.map(async (t, i) => {
        await ModuleRepository.upsertTopic(db, {
          id: t.id,
          moduleId: modPayload.id,
          title: t.title,
          content: t.content,
          orderIndex: i,
          addTerminalByDefault: t.addTerminalByDefault,
          xpReward: t.xpReward,
          updatedBy: userId,
        })

        const incomingTasks = t.tasks
        if (incomingTasks.length > 0) {
          await Promise.all(
            incomingTasks.map(async (tsk, j) => {
              await ModuleRepository.upsertTask(db, {
                id: tsk.id,
                topicId: t.id,
                title: tsk.title,
                description: tsk.description,
                verifyCommand: tsk.verifyCommand,
                setupScript: tsk.setupScript,
                cleanupScript: tsk.cleanupScript,
                hasSetup: tsk.hasSetup,
                isCtf: tsk.isCtf,
                ctfFlag: tsk.ctfFlag,
                xp: tsk.xp,
                orderIndex: j,
                solution: tsk.solution,
                hints: tsk.hints || [],
              })
            })
          )
        }
      })
    )
  }

  return { success: true }
}
