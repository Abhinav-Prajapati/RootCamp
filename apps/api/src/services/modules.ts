import { eq, inArray } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { Db } from '@rootcamp/db';
import { modules, topics, tasks } from '@rootcamp/db';


export async function getAllModules(db: Db) {
  const res = await db.query.modules.findMany({
    orderBy: (modules, { desc }) => [desc(modules.createdAt)],
    with: {
      topics: {
        with: { tasks: true }
      }
    }
  });
  return res;
}

export async function getPublishedModules(db: Db) {
  const res = await db.query.modules.findMany({
    where: eq(modules.isPublished, true),
    orderBy: (modules, { desc }) => [desc(modules.createdAt)],
    with: {
      topics: {
        with: { tasks: true }
      }
    }
  });
  return res;
}

export async function getModuleBySlug(db: Db, slug: string) {
  const result = await db.query.modules.findFirst({
    where: eq(modules.slug, slug),
    with: {
      topics: {
        orderBy: (topics, { asc }) => [asc(topics.orderIndex)],
        with: {
          tasks: {
            orderBy: (tasks, { asc }) => [asc(tasks.orderIndex)],
          }
        }
      }
    }
  });
  return result || null;
}

export async function createDraftModule(db: Db, userId: string) {
  const nano = nanoid(10).toLowerCase();
  const newId = `module_${nano}`;
  const slug = `new-module-${nano}`;

  const [insertedModule] = await db.insert(modules).values({
    id: newId,
    slug: slug,
    title: "New Unnamed Mission",
    difficulty: "Easy",
    type: "GUIDED",
    createdBy: userId,
  }).returning();

  return { ...insertedModule, topics: [] };
}

export async function deleteModule(db: Db, id: string, userId: string) {
  const mod = await db.query.modules.findFirst({ where: eq(modules.id, id) });
  if (!mod) throw new Error('Module not found');
  if (mod.createdBy !== userId) throw new Error('Forbidden');
  await db.delete(modules).where(eq(modules.id, id));
  return { success: true };
}

export async function deleteTopic(db: Db, id: string, userId: string) {
  const topic = await db.query.topics.findFirst({ where: eq(topics.id, id) });
  if (!topic) throw new Error('Topic not found');
  const mod = await db.query.modules.findFirst({ where: eq(modules.id, topic.moduleId) });
  if (!mod) throw new Error('Module not found');
  if (mod.createdBy !== userId) throw new Error('Forbidden');
  await db.delete(topics).where(eq(topics.id, id));
  return { success: true };
}

export async function deleteTask(db: Db, id: string, userId: string) {
  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, id) });
  if (!task) throw new Error('Task not found');
  const topic = await db.query.topics.findFirst({ where: eq(topics.id, task.topicId) });
  if (!topic) throw new Error('Topic not found');
  const mod = await db.query.modules.findFirst({ where: eq(modules.id, topic.moduleId) });
  if (!mod) throw new Error('Module not found');
  if (mod.createdBy !== userId) throw new Error('Forbidden');
  await db.delete(tasks).where(eq(tasks.id, id));
  return { success: true };
}

export async function saveModuleFull(db: Db, userId: string, modPayload: any) {
  // 0. Authorization Check
  const existingMod = await db.query.modules.findFirst({ where: eq(modules.id, modPayload.id) });
  if (existingMod && existingMod.createdBy !== userId) {
    throw new Error('Forbidden');
  }

  // 1. Upsert Module
  await db.insert(modules)
    .values({
      id: modPayload.id,
      slug: modPayload.slug,
      title: modPayload.title,
      difficulty: modPayload.difficulty,
      type: modPayload.type,
      category: modPayload.category,
      isPublished: modPayload.is_published ?? modPayload.isPublished,
      xpReward: modPayload.xp_reward ?? modPayload.xpReward ?? 0,
      updatedBy: userId,
    })
    .onConflictDoUpdate({
      target: modules.id,
      set: {
        slug: modPayload.slug,
        title: modPayload.title,
        difficulty: modPayload.difficulty,
        type: modPayload.type,
        category: modPayload.category,
        isPublished: modPayload.is_published ?? modPayload.isPublished,
        xpReward: modPayload.xp_reward ?? modPayload.xpReward ?? 0,
        updatedBy: userId,
        updatedAt: new Date(),
      }
    });

  // 2. Fetch existing to diff
  const existingTopics = await db.query.topics.findMany({
    where: eq(topics.moduleId, modPayload.id),
    with: { tasks: true }
  });

  const existingTopicIds = existingTopics.map(t => t.id);
  const existingTaskIds = existingTopics.flatMap(t => t.tasks.map(tsk => tsk.id));

  const incomingTopics = modPayload.topics || [];
  const incomingTopicIds = incomingTopics.map((t: any) => t.id);
  const incomingTaskIds = incomingTopics.flatMap((t: any) => (t.tasks || []).map((tsk: any) => tsk.id));

  const topicsToDelete = existingTopicIds.filter(id => !incomingTopicIds.includes(id));
  const tasksToDelete = existingTaskIds.filter(id => !incomingTaskIds.includes(id));

  // 3. Delete orphans
  if (tasksToDelete.length > 0) {
    await db.delete(tasks).where(inArray(tasks.id, tasksToDelete));
  }
  if (topicsToDelete.length > 0) {
    await db.delete(topics).where(inArray(topics.id, topicsToDelete));
  }

  // 4. Upsert topics
  if (incomingTopics.length > 0) {
    for (let i = 0; i < incomingTopics.length; i++) {
      const t = incomingTopics[i];
      await db.insert(topics).values({
        id: t.id,
        moduleId: modPayload.id,
        title: t.title,
        content: t.content,
        orderIndex: i,
        addTerminalByDefault: t.add_terminal_by_default ?? t.addTerminalByDefault ?? false,
        xpReward: t.xp_reward ?? t.xpReward ?? 0,
        updatedBy: userId,
      }).onConflictDoUpdate({
        target: topics.id,
        set: {
          title: t.title,
          content: t.content,
          orderIndex: i,
          addTerminalByDefault: t.add_terminal_by_default ?? t.addTerminalByDefault ?? false,
          xpReward: t.xp_reward ?? t.xpReward ?? 0,
          updatedBy: userId,
          updatedAt: new Date(),
        }
      });

      // 5. Upsert tasks for this topic
      const incomingTasks = t.tasks || [];
      if (incomingTasks.length > 0) {
        for (let j = 0; j < incomingTasks.length; j++) {
          const tsk = incomingTasks[j];
          await db.insert(tasks).values({
            id: tsk.id,
            topicId: t.id,
            title: tsk.title,
            description: tsk.description,
            verifyCommand: tsk.verify_command ?? tsk.verifyCommand,
            setupScript: tsk.setup_script ?? tsk.setupScript,
            cleanupScript: tsk.cleanup_script ?? tsk.cleanupScript,
            hasSetup: tsk.has_setup ?? tsk.hasSetup ?? false,
            isCtf: tsk.is_ctf ?? tsk.isCtf ?? false,
            ctfFlag: tsk.ctf_flag ?? tsk.ctfFlag,
            xp: tsk.xp ?? 0,
            orderIndex: j,
          }).onConflictDoUpdate({
            target: tasks.id,
            set: {
              title: tsk.title,
              description: tsk.description,
              verifyCommand: tsk.verify_command ?? tsk.verifyCommand,
              setupScript: tsk.setup_script ?? tsk.setupScript,
              cleanupScript: tsk.cleanup_script ?? tsk.cleanupScript,
              hasSetup: tsk.has_setup ?? tsk.hasSetup ?? false,
              isCtf: tsk.is_ctf ?? tsk.isCtf ?? false,
              ctfFlag: tsk.ctf_flag ?? tsk.ctfFlag,
              xp: tsk.xp ?? 0,
              orderIndex: j,
              updatedAt: new Date(),
            }
          });
        }
      }
    }
  }

  return { success: true };
}
