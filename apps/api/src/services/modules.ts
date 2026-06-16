import { eq, inArray } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { Db } from '../db';
import { modules, topics, tasks } from '../db';

function mapTask(t: any) {
  return {
    ...t,
    topic_id: t.topicId,
    order_index: t.orderIndex,
    is_ctf: t.isCtf,
    ctf_flag: t.ctfFlag,
    has_setup: t.hasSetup,
    setup_script: t.setupScript,
    cleanup_script: t.cleanupScript,
    verify_command: t.verifyCommand,
    created_at: t.createdAt,
    updated_at: t.updatedAt,
  };
}

function mapTopic(t: any) {
  return {
    ...t,
    module_id: t.moduleId,
    order_index: t.orderIndex,
    xp_reward: t.xpReward,
    add_terminal_by_default: t.addTerminalByDefault,
    created_by: t.createdBy,
    updated_by: t.updatedBy,
    created_at: t.createdAt,
    updated_at: t.updatedAt,
    tasks: (t.tasks || []).map(mapTask)
  };
}

function mapModule(m: any) {
  return {
    ...m,
    is_published: m.isPublished,
    xp_reward: m.xpReward,
    created_by: m.createdBy,
    updated_by: m.updatedBy,
    created_at: m.createdAt,
    updated_at: m.updatedAt,
    topics: (m.topics || []).map(mapTopic)
  };
}

export async function getAllModules(db: Db) {
  const res = await db.query.modules.findMany({
    orderBy: (modules, { desc }) => [desc(modules.createdAt)],
    with: {
      topics: {
        with: { tasks: true }
      }
    }
  });
  return res.map(mapModule);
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
  return res.map(mapModule);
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
  return result ? mapModule(result) : null;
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

  return mapModule({ ...insertedModule, topics: [] });
}

export async function deleteModule(db: Db, id: string) {
  await db.delete(modules).where(eq(modules.id, id));
  return { success: true };
}

export async function deleteTopic(db: Db, id: string) {
  await db.delete(topics).where(eq(topics.id, id));
  return { success: true };
}

export async function deleteTask(db: Db, id: string) {
  await db.delete(tasks).where(eq(tasks.id, id));
  return { success: true };
}

export async function saveModuleFull(db: Db, userId: string, modPayload: any) {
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
