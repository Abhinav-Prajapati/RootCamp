import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

import * as authSchema from './auth-schema';
import * as modulesSchema from './modules-schema';

// Export all schemas for direct usage
export * from './auth-schema';
export * from './modules-schema';
export * from './subjects';
export * from './ability';

// Helper to create DB connection
const schema = { ...authSchema, ...modulesSchema };

export function createDb(databaseUrl: string) {
  const sql = neon(databaseUrl);
  return drizzle(sql, { schema });
}

export type Db = ReturnType<typeof createDb>;

// --- INFERRED TYPES ---
export type User = typeof authSchema.user.$inferSelect;
export type Session = typeof authSchema.session.$inferSelect;
export type Account = typeof authSchema.account.$inferSelect;

export type Module = typeof modulesSchema.modules.$inferSelect;
export type Topic = typeof modulesSchema.topics.$inferSelect;
export type Task = typeof modulesSchema.tasks.$inferSelect;
export type TaskProgress = typeof modulesSchema.taskProgress.$inferSelect;
export type TopicProgress = typeof modulesSchema.topicProgress.$inferSelect;
