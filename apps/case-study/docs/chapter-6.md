# Chapter 6: Edge Infrastructure & RBAC Security Matrix

## Deep Dive 3: Edge Infrastructure & RBAC Security Matrix

While the interactive learning execution environments happen wholly inside the client runtime context, maintaining a global platform requires a secure, high-availability, low-latency API plane. 

RootCamp addresses this requirement by distributing backend operations directly to network edges and reinforcing mutations through code-enforced, granular access matrices.

### 1. Edge-Native APIs with Cloudflare Workers

Instead of funneling globally distributed user operations back to single-region monolithic servers or slow serverless instances prone to cold starts, `apps/api` is engineered for **Cloudflare Workers** using the lightweight Hono framework.

* **Sub-10ms Routing:** API endpoints execute within V8 isolates deployed globally across Cloudflare's network, ensuring requests hit the physically closest datacenter.
* **Decoupled State Syncing:** When a task completes, progress mutations (`/api/progress`) resolve instantly at the edge layer. This pipeline allows user progress sync requests to happen concurrently without degrading UI performance.

```text
[Global Client] ──(Low Latency REST)──> [Cloudflare Workers (Edge Node)]
                                                   │
                                     (Drizzle ORM Connection Pool)
                                                   ▼
                                      [Supabase PostgreSQL Cluster]
```

### 2. Type-Safe Data Layers (`packages/db`)

RootCamp leverages Drizzle ORM inside a shared workspace structure to strictly separate relational mappings from routing logic. This structural definition gives both your API apps and maintenance worker routines identical type guarantees.

```typescript
// Shared module-schema configuration mapping nested curricular bounds
import { pgTable, uuid, text, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

export const modules = pgTable('modules', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  isPublished: boolean('is_published').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const topics = pgTable('topics', {
  id: uuid('id').defaultRandom().primaryKey(),
  moduleId: uuid('module_id').references(() => modules.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  contentMarkdown: text('content_markdown').notNull(),
  sortOrder: integer('sort_order').notNull(),
});

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  topicId: uuid('topic_id').references(() => topics.id, { onDelete: 'cascade' }),
  instructions: text('instructions').notNull(),
  assertionCommand: text('assertion_command').notNull(),
  expectedOutput: text('expected_output'),
  points: integer('points').default(10).notNull(),
});
```

### 3. Declarative Security: Better-Auth + CASL Matrix

Security in public-facing platforms cannot rely on simple string checks like `if (user.role === 'admin')`. Complex apps require flexible matrices specifying exactly what operations are valid under explicit conditions. RootCamp solves this via a combination of Better-Auth and CASL authorization logic.

#### Defining Subject Matrix Capabilities (`packages/db/src/ability.ts`)
Permissions are described through clean structural policies:

```typescript
import { AbilityBuilder, PureAbility } from '@casl/ability';

export type Actions = 'create' | 'read' | 'update' | 'delete' | 'publish';
export type Subjects = 'Module' | 'Topic' | 'Task' | 'UserProgress' | 'all';

export type AppAbility = PureAbility<[Actions, Subjects]>;

export function defineAbilityForUser(user: { id: string; role: string }) {
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(PureAbility);

  if (user.role === 'admin') {
    can('manage', 'all'); // Complete administrative clearance
  } else {
    // Public permissions matrix
    can('read', 'Module', { isPublished: true });
    can('read', 'Topic');
    can('read', 'UserProgress', { userId: user.id });
    can('update', 'UserProgress', { userId: user.id });
    
    // Explicit protection constraints
    cannot('publish', 'Module');
    cannot('delete', 'Module');
  }

  return build();
}
```

#### Frontend Enforcement (`apps/web/src/components/Can.tsx`)
Because these policies are exported in a shared module, the frontend UI locks or opens features dynamically based on permissions without code duplication:

```tsx
import { createContext, PropsWithChildren } from 'react';
import { createContextualCan } from '@casl/react';
import { AppAbility } from '@rootcamp/db';

export const AbilityContext = createContext<AppAbility | null>(null);
export const Can = createContextualCan(AbilityContext.Consumer);

// Example use inside the Course Editor panel layout
export function ModuleActionTray({ moduleId }: { moduleId: string }) {
  return (
    <div className="flex gap-2">
      <Can I="update" a="Module">
        <Button variant="outline">Save Changes</Button>
      </Can>
      
      <Can I="publish" a="Module">
        <Button variant="default" className="bg-emerald-600">Publish Live</Button>
      </Can>
    </div>
  );
}
```

### Security Benefits

*   **Isomorphic Policy Engine:** The same rule definitions that prevent unprivileged users from rendering administrative controls are used by edge routing middleware to block unauthorized REST mutations.
*   **Secure Authentication State Contexts:** Better-Auth ensures session persistence across edge boundaries, linking user entities safely to their scoped records within Supabase PostgreSQL storage pools.
