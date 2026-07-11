import { z } from 'zod';
import { validateMdxOnServer } from '../lib/mdx-validator';

export const TaskSchema = z.object({
  id: z.string().min(1, 'Task ID is required'),
  title: z.string().min(1, 'Task title is required').max(200),
  description: z.string().nullable().optional(),
  orderIndex: z.number().int().min(0).optional(),
  xp: z.number().int().min(0).optional().default(0),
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
  id: z.string().min(1, 'Topic ID is required'),
  title: z.string().min(1, 'Topic title is required').max(200),
  content: z
    .string()
    .nullable()
    .optional()
    .superRefine((val, ctx) => {
      if (!val) return;
      const { valid, errors } = validateMdxOnServer(val);
      if (!valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Unsafe MDX content: ${errors.join('; ')}`,
        });
      }
    }),
  orderIndex: z.number().int().min(0).optional(),
  xpReward: z.number().int().min(0).optional().default(0),
  addTerminalByDefault: z.boolean().optional().default(false),
  tasks: z.array(TaskSchema).optional().default([]),
});

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const ModulePayloadSchema = z.object({
  id: z.string().min(1, 'Module ID is required'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .max(120)
    .regex(SLUG_REGEX, 'Slug must be lowercase alphanumeric with hyphens'),
  title: z.string().min(1, 'Module title is required').max(200),
  category: z.string().max(100).nullable().optional(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).nullable().optional(),
  type: z.enum(['GUIDED', 'CHALLENGE', 'PROJECT']).nullable().optional(),
  isPublished: z.boolean().optional().default(false),
  xpReward: z.number().int().min(0).optional().default(0),
  themeColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid hex color')
    .nullable()
    .optional(),
  imageUrl: z.string().url().nullable().optional(),
  icon: z.string().max(100).nullable().optional(),
  section: z.string().max(100).nullable().optional(),
  tags: z.array(z.string().max(50)).nullable().optional().default([]),
  topics: z.array(TopicSchema).optional().default([]),
});

export type ModulePayload = z.infer<typeof ModulePayloadSchema>;
