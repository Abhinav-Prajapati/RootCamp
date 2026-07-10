import { eq, inArray } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import type { Db } from '@rootcamp/db';
import { modules, topics, tasks } from '@rootcamp/db';
import type { ModulePayload } from '../schemas/modules';
import { NotFoundError } from '../lib/errors';


export async function getAllModules(db: Db) {
  const res = await db.query.modules.findMany({
    orderBy: (modules, { desc }) => [desc(modules.createdAt)],
    with: {
      topics: {
        with: { tasks: true }
      },
      author: true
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
      },
      author: true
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

export async function getModuleById(db: Db, id: string) {
  return await db.query.modules.findFirst({ where: eq(modules.id, id) });
}

export async function getTopicById(db: Db, id: string) {
  return await db.query.topics.findFirst({ where: eq(topics.id, id) });
}

export async function getTaskById(db: Db, id: string) {
  return await db.query.tasks.findFirst({ where: eq(tasks.id, id) });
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

  const topicId = `topic_${nanoid(10).toLowerCase()}`;
  const [insertedTopic] = await db.insert(topics).values({
    id: topicId,
    moduleId: newId,
    title: "Introduction",
    content: "",
    orderIndex: 0,
    addTerminalByDefault: true,
    xpReward: 0,
    createdBy: userId,
  }).returning();

  return { ...insertedModule, topics: [{...insertedTopic, tasks: []}] };
}

export async function deleteModule(db: Db, id: string) {
  const mod = await db.query.modules.findFirst({ where: eq(modules.id, id) });
  if (!mod) throw new NotFoundError('Module', id);
  await db.delete(modules).where(eq(modules.id, id));
  return { success: true };
}

export async function deleteTopic(db: Db, id: string) {
  const topic = await db.query.topics.findFirst({ where: eq(topics.id, id) });
  if (!topic) throw new NotFoundError('Topic', id);
  await db.delete(topics).where(eq(topics.id, id));
  return { success: true };
}

export async function deleteTask(db: Db, id: string) {
  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, id) });
  if (!task) throw new NotFoundError('Task', id);
  await db.delete(tasks).where(eq(tasks.id, id));
  return { success: true };
}

export async function saveModuleFull(db: Db, userId: string, modPayload: ModulePayload) {
  await db.insert(modules)
    .values({
      id: modPayload.id,
      slug: modPayload.slug,
      title: modPayload.title,
      difficulty: modPayload.difficulty,
      type: modPayload.type,
      category: modPayload.category,
      isPublished: modPayload.isPublished,
      xpReward: modPayload.xpReward,
      themeColor: modPayload.themeColor,
      imageUrl: modPayload.imageUrl,
      icon: modPayload.icon,
      section: modPayload.section,
      tags: modPayload.tags,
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
        isPublished: modPayload.isPublished,
        xpReward: modPayload.xpReward,
        themeColor: modPayload.themeColor,
        imageUrl: modPayload.imageUrl,
        icon: modPayload.icon,
        section: modPayload.section,
        tags: modPayload.tags,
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

  const incomingTopics = modPayload.topics;
  const incomingTopicIds = incomingTopics.map(t => t.id);
  const incomingTaskIds = incomingTopics.flatMap(t => t.tasks.map(tsk => tsk.id));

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
    await Promise.all(incomingTopics.map(async (t, i) => {
      await db.insert(topics).values({
        id: t.id,
        moduleId: modPayload.id,
        title: t.title,
        content: t.content,
        orderIndex: i,
        addTerminalByDefault: t.addTerminalByDefault,
        xpReward: t.xpReward,
        updatedBy: userId,
      }).onConflictDoUpdate({
        target: topics.id,
        set: {
          title: t.title,
          content: t.content,
          orderIndex: i,
          addTerminalByDefault: t.addTerminalByDefault,
          xpReward: t.xpReward,
          updatedBy: userId,
          updatedAt: new Date(),
        }
      });

      // 5. Upsert tasks for this topic
      const incomingTasks = t.tasks;
      if (incomingTasks.length > 0) {
        await Promise.all(incomingTasks.map(async (tsk, j) => {
          await db.insert(tasks).values({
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
          }).onConflictDoUpdate({
            target: tasks.id,
            set: {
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
              updatedAt: new Date(),
            }
          });
        }));
      }
    }));
  }

  return { success: true };
}
