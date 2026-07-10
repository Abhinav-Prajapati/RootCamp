import { eq, inArray } from 'drizzle-orm'
import type { Db, Module, Topic, Task } from '@rootcamp/db'
import { modules, topics, tasks } from '@rootcamp/db'

export const ModuleRepository = {
  async findAll(db: Db, options?: { publishedOnly?: boolean }) {
    const whereClause = options?.publishedOnly ? eq(modules.isPublished, true) : undefined
    return await db.query.modules.findMany({
      where: whereClause,
      orderBy: (modules, { desc }) => [desc(modules.createdAt)],
      with: {
        topics: {
          with: { tasks: true },
        },
        author: true,
      },
    })
  },

  async findBySlugWithDetails(db: Db, slug: string) {
    return await db.query.modules.findFirst({
      where: eq(modules.slug, slug),
      with: {
        topics: {
          orderBy: (topics, { asc }) => [asc(topics.orderIndex)],
          with: {
            tasks: {
              orderBy: (tasks, { asc }) => [asc(tasks.orderIndex)],
            },
          },
        },
      },
    })
  },

  async findModuleById(db: Db, id: string): Promise<Module | null> {
    const mod = await db.query.modules.findFirst({ where: eq(modules.id, id) })
    return mod || null
  },

  async findTopicById(db: Db, id: string): Promise<Topic | null> {
    const topic = await db.query.topics.findFirst({ where: eq(topics.id, id) })
    return topic || null
  },

  async findTaskById(db: Db, id: string): Promise<Task | null> {
    const task = await db.query.tasks.findFirst({ where: eq(tasks.id, id) })
    return task || null
  },

  async insertModule(db: Db, values: typeof modules.$inferInsert) {
    const [inserted] = await db.insert(modules).values(values).returning()
    return inserted
  },

  async updateModule(db: Db, id: string, values: Partial<typeof modules.$inferInsert>) {
    const [updated] = await db.update(modules).set(values).where(eq(modules.id, id)).returning()
    return updated || null
  },

  async deleteModule(db: Db, id: string) {
    await db.delete(modules).where(eq(modules.id, id))
  },

  async insertTopic(db: Db, values: typeof topics.$inferInsert) {
    const [inserted] = await db.insert(topics).values(values).returning()
    return inserted
  },

  async updateTopic(db: Db, id: string, values: Partial<typeof topics.$inferInsert>) {
    const [updated] = await db.update(topics).set(values).where(eq(topics.id, id)).returning()
    return updated || null
  },

  async deleteTopic(db: Db, id: string) {
    await db.delete(topics).where(eq(topics.id, id))
  },

  async deleteTopicsByModuleId(db: Db, moduleId: string) {
    await db.delete(topics).where(eq(topics.moduleId, moduleId))
  },

  async insertTask(db: Db, values: typeof tasks.$inferInsert) {
    const [inserted] = await db.insert(tasks).values(values).returning()
    return inserted
  },

  async upsertModule(db: Db, values: typeof modules.$inferInsert) {
    await db
      .insert(modules)
      .values(values)
      .onConflictDoUpdate({
        target: modules.id,
        set: {
          slug: values.slug,
          title: values.title,
          difficulty: values.difficulty,
          type: values.type,
          category: values.category,
          isPublished: values.isPublished,
          xpReward: values.xpReward,
          themeColor: values.themeColor,
          imageUrl: values.imageUrl,
          icon: values.icon,
          section: values.section,
          tags: values.tags,
          updatedBy: values.updatedBy,
          updatedAt: new Date(),
        },
      })
  },

  async upsertTopic(db: Db, values: typeof topics.$inferInsert) {
    await db
      .insert(topics)
      .values(values)
      .onConflictDoUpdate({
        target: topics.id,
        set: {
          title: values.title,
          content: values.content,
          orderIndex: values.orderIndex,
          addTerminalByDefault: values.addTerminalByDefault,
          xpReward: values.xpReward,
          updatedBy: values.updatedBy,
          updatedAt: new Date(),
        },
      })
  },

  async upsertTask(db: Db, values: typeof tasks.$inferInsert) {
    await db
      .insert(tasks)
      .values(values)
      .onConflictDoUpdate({
        target: tasks.id,
        set: {
          title: values.title,
          description: values.description,
          verifyCommand: values.verifyCommand,
          setupScript: values.setupScript,
          cleanupScript: values.cleanupScript,
          hasSetup: values.hasSetup,
          isCtf: values.isCtf,
          ctfFlag: values.ctfFlag,
          xp: values.xp,
          orderIndex: values.orderIndex,
          solution: values.solution,
          hints: values.hints || [],
          updatedAt: new Date(),
        },
      })
  },

  async findTopicsByModuleId(db: Db, moduleId: string) {
    return await db.query.topics.findMany({
      where: eq(topics.moduleId, moduleId),
      with: { tasks: true },
    })
  },

  async deleteTask(db: Db, id: string) {
    await db.delete(tasks).where(eq(tasks.id, id))
  },

  async deleteTasksByIds(db: Db, taskIds: string[]) {
    if (taskIds.length === 0) return
    await db.delete(tasks).where(inArray(tasks.id, taskIds))
  },

  async deleteTopicsByIds(db: Db, topicIds: string[]) {
    if (topicIds.length === 0) return
    await db.delete(topics).where(inArray(topics.id, topicIds))
  },

  async deleteTasksByTopicIds(db: Db, topicIds: string[]) {
    if (topicIds.length === 0) return
    await db.delete(tasks).where(inArray(tasks.topicId, topicIds))
  },

  async findTasksByTopicId(db: Db, topicId: string) {
    return await db.query.tasks.findMany({ where: eq(tasks.topicId, topicId) })
  },
}
