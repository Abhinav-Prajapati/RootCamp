import { z } from 'zod';

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable().optional(),
  orderIndex: z.number().optional(),
  xp: z.number().optional().default(0),
  isCtf: z.boolean().optional().default(false),
  ctfFlag: z.string().nullable().optional(),
  hasSetup: z.boolean().optional().default(false),
  setupScript: z.string().nullable().optional(),
  cleanupScript: z.string().nullable().optional(),
  verifyCommand: z.string().nullable().optional(),
  solution: z.string().nullable().optional(),
  hints: z.array(z.string()).nullable().optional().default([]),
});

export const TopicSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string().nullable().optional(),
  orderIndex: z.number().optional(),
  xpReward: z.number().optional().default(0),
  addTerminalByDefault: z.boolean().optional().default(false),
  tasks: z.array(TaskSchema).optional().default([]),
});

export const ModulePayloadSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  category: z.string().nullable().optional(),
  difficulty: z.string().nullable().optional(),
  type: z.string().nullable().optional(),
  isPublished: z.boolean().optional().default(false),
  xpReward: z.number().optional().default(0),
  themeColor: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  section: z.string().nullable().optional(),
  tags: z.array(z.string()).nullable().optional().default([]),
  topics: z.array(TopicSchema).optional().default([]),
});

export type ModulePayload = z.infer<typeof ModulePayloadSchema>;
