import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, boolean, integer, primaryKey, json } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const modules = pgTable("modules", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category"),
  difficulty: text("difficulty"),
  icon: text("icon"),
  section: text("section"),
  type: text("type"),
  tags: text("tags").array(),
  isPublished: boolean("is_published").default(false),
  xpReward: integer("xp_reward").default(0),
  themeColor: text("theme_color").default("#10b981"),
  imageUrl: text("image_url"),
  createdBy: text("created_by").references(() => user.id),
  updatedBy: text("updated_by").references(() => user.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const topics = pgTable("topics", {
  id: text("id").primaryKey(),
  moduleId: text("module_id").notNull().references(() => modules.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content"),
  orderIndex: integer("order_index").default(0),
  xpReward: integer("xp_reward").default(0),
  addTerminalByDefault: boolean("add_terminal_by_default").default(false),
  createdBy: text("created_by").references(() => user.id),
  updatedBy: text("updated_by").references(() => user.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const tasks = pgTable("tasks", {
  id: text("id").primaryKey(),
  topicId: text("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  orderIndex: integer("order_index").default(0),
  xp: integer("xp").default(0).notNull(),
  isCtf: boolean("is_ctf").default(false),
  ctfFlag: text("ctf_flag"),
  hasSetup: boolean("has_setup").default(false),
  setupScript: text("setup_script"),
  cleanupScript: text("cleanup_script"),
  verifyCommand: text("verify_command"),
  solution: text("solution"),
  hints: json("hints").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const taskProgress = pgTable("task_progress", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  taskId: text("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  status: text("status").notNull(), // 'passed', etc.
  completedAt: timestamp("completed_at").defaultNow().notNull(),
}, (table) => {
  return {
    pk: primaryKey({ columns: [table.userId, table.taskId] }),
  }
});

export const topicProgress = pgTable("topic_progress", {
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  topicId: text("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  status: text("status").notNull(), // 'completed', etc.
  completedAt: timestamp("completed_at").defaultNow().notNull(),
}, (table) => {
  return {
    pk: primaryKey({ columns: [table.userId, table.topicId] }),
  }
});

export const moduleRelations = relations(modules, ({ many, one }) => ({
  topics: many(topics),
  author: one(user, {
    fields: [modules.createdBy],
    references: [user.id],
  })
}));

export const topicRelations = relations(topics, ({ one, many }) => ({
  module: one(modules, {
    fields: [topics.moduleId],
    references: [modules.id],
  }),
  tasks: many(tasks),
  topicProgress: many(topicProgress)
}));

export const taskRelations = relations(tasks, ({ one, many }) => ({
  topic: one(topics, {
    fields: [tasks.topicId],
    references: [topics.id],
  }),
  taskProgress: many(taskProgress)
}));

export const taskProgressRelations = relations(taskProgress, ({ one }) => ({
  user: one(user, {
    fields: [taskProgress.userId],
    references: [user.id],
  }),
  task: one(tasks, {
    fields: [taskProgress.taskId],
    references: [tasks.id],
  })
}));

export const topicProgressRelations = relations(topicProgress, ({ one }) => ({
  user: one(user, {
    fields: [topicProgress.userId],
    references: [user.id],
  }),
  topic: one(topics, {
    fields: [topicProgress.topicId],
    references: [topics.id],
  })
}));
