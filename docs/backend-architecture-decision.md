# Backend Architecture Decision: Dedicated Backend vs Supabase

## Executive Summary

This document analyzes whether RootCamp should introduce a dedicated backend service alongside or replacing parts of Supabase. Given your current setup (Auth + Database + RLS + Edge Functions + Storage) and primary concern (complex permissions), we recommend a **phased approach** that keeps Supabase for data storage but introduces a thin API layer for permission logic and complex business rules.

---

## Current Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      React Client                            │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST/Supabase JS SDK
┌─────────────────────▼───────────────────────────────────────┐
│              Supabase (Multi-tenant SaaS)                    │
├─────────────────────┬───────────────────────────────────────┤
│  Auth               │  Database         │  Edge Functions    │
│  - User accounts    │  - modules        │  - Complex ops    │
│  - JWT tokens       │  - topics         │  - Webhooks       │
│  - Sessions         │  - tasks          │  - API mashups    │
│                     │  - progress       │                    │
│                     │  - users          │                    │
├─────────────────────┴───────────────────────────────────────┤
│  Storage                                                   │
│  - Avatars                                                 │
│  - Course exports                                          │
└─────────────────────────────────────────────────────────────┘
```

### What Supabase Handles Well

| Feature | Implementation |
|---------|----------------|
| User authentication | Supabase Auth with JWT |
| Database storage | PostgreSQL with schema |
| Row Level Security | RLS policies per table |
| File storage | Supabase Storage buckets |
| Serverless functions | Supabase Edge Functions |

### Your Pain Point: Complex Permissions

From your response, the main challenge is **complex permissions**. Let's analyze what's causing this.

---

## Why Supabase Permissions Get Complex

### The RLS Paradox

Supabase's Row Level Security is powerful but has limits:

```
RLS works best for:          RLS struggles with:
─────────────────────────     ─────────────────────────
• User owns record            • Hierarchical roles
• User is member of group     • Delegated permissions
• Record is public            • Context-dependent rules
• Simple boolean conditions   • Cross-table lookups
                               • Time-based access
                               • Rate limiting
                               • Audit requirements
```

### Common Complexity Symptoms

1. **Deeply nested RLS policies** — policies that need 3+ JOINs to check permission
2. **Application-level permission checks** — logic that should be in DB but can't be expressed in SQL
3. **Edge Functions duplicating logic** — same permission check written in multiple places
4. **Difficulty auditing** — can't easily log "who can do what"
5. **Testing nightmares** — hard to verify RLS policies work correctly

### RootCamp-Specific Permission Scenarios

Consider these permission requirements:

```typescript
// Scenario 1: Module Editor Access
canUserEditModule(user, module) →
  user.role === 'admin' ||
  user.role === 'editor' ||
  (user.id === module.created_by && module.is_draft) ||
  (user.enrolled_in_course && course.has_editor_access)

// Scenario 2: Task Verification
canUserVerifyTask(user, task, topic) →
  user.enrolled_in_module(module) &&
  topic.position <= user.highest_completed_topic + 1 &&
  task.type !== 'hidden' &&
  !user.completed_task(task.id)

// Scenario 3: Progress Recalculation
// When admin changes XP value, recalculate all affected user progress
// Requires: Read users → Calculate → Write back → Notify
```

These can't be elegantly expressed in pure RLS.

---

## Option Analysis

### Option A: Keep Everything in Supabase

**Pros:**
- Simplest architecture
- No additional infrastructure
- Supabase handles auth, DB, storage
- Fastest to implement
- Good for startups/mvps

**Cons:**
- Permission logic leaks into client or edge functions
- Hard to test and audit
- RLS policies become unwieldy
- Business logic scattered
- Potential security vulnerabilities

**Best for:** Simple apps with flat hierarchies, primarily owner-managed content

### Option B: Dedicated Backend (Recommended for your case)

**Architecture:**
```
┌─────────────────────────────────────────────────────────────┐
│                      React Client                            │
└─────────────────────┬───────────────────────────────────────┘
                      │ REST API
┌─────────────────────▼───────────────────────────────────────┐
│              Dedicated Backend (Node/Go/Python)             │
│  ─────────────────────────────────────────────────────────  │
│  • Permission logic (single source of truth)                │
│  • Business rules                                           │
│  • External API integrations                                │
│  • Complex queries & aggregations                           │
│  • Caching layer                                            │
├─────────────────────────────────────────────────────────────┤
│  Supabase (Data Layer)                                      │
│  • PostgreSQL (source of truth)                             │
│  • Storage                                                  │
│  • Auth (or migrate to backend-managed)                     │
└─────────────────────────────────────────────────────────────┘
```

**Pros:**
- Clean separation of concerns
- Single permission enforcement point
- Easy to test and audit
- Can implement complex workflows
- Cache + optimize expensive queries
- Independent scaling of API layer

**Cons:**
- Additional infrastructure to deploy/maintain
- Need to sync auth between backend and Supabase
- More complex local development
- Database becomes "just" a data store

**Best for:** Apps with complex business logic, multiple user roles, audit requirements, or scale concerns

### Option C: Hybrid (Phased Approach)

Start with a thin backend that handles:
1. Permission checks
2. Complex data mutations
3. Admin operations

Keep Supabase for:
1. User authentication (or migrate)
2. Read queries (with RLS for simple cases)
3. Storage
4. Real-time subscriptions

This is the **recommended path** for RootCamp.

---

## Recommended Architecture for RootCamp

### Proposed Layered Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         React Client                              │
│    ┌─────────────────────────────────────────────────────────┐   │
│    │  RTK Query / React Query                                 │   │
│    │  • Caches responses                                      │   │
│    │  • Optimistic updates                                    │   │
│    │  • Automatic refetch                                     │   │
│    └─────────────────────────────────────────────────────────┘   │
└───────────────────────────┬──────────────────────────────────────┘
                            │ REST/GraphQL
┌───────────────────────────▼──────────────────────────────────────┐
│                    API Gateway (optional)                         │
│    • Rate limiting                                              │
│    • Request validation                                         │
│    • Logging                                                    │
└───────────────────────────┬──────────────────────────────────────┘
                            │
┌───────────────────────────▼──────────────────────────────────────┐
│                   Application Backend                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Permissions  │  │ Business     │  │ Integration          │   │
│  │ Service      │  │ Logic        │  │ Layer                │   │
│  ├──────────────┤  ├──────────────┤  ├──────────────────────┤   │
│  │ • RBAC       │  │ • Progress   │  │ • GitHub OAuth       │   │
│  │ • check()    │  │   calc       │  │ • Email notifications│   │
│  │ • grant()    │  │ • XP awards  │  │ • Webhooks           │   │
│  │ • audit log  │  │ • Module     │  │                      │   │
│  │              │  │   publish    │  │                      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│                            │                                    │
│  ┌────────────────────────▼────────────────────────────────┐  │
│  │                   Data Access Layer                       │  │
│  │   • Repository pattern                                    │  │
│  │   • Query optimization                                    │  │
│  │   • Caching (Redis/Memory)                                │  │
│  └───────────────────────────────────────────────────────────┘  │
└───────────────────────────┬──────────────────────────────────────┘
                            │
┌───────────────────────────▼──────────────────────────────────────┐
│                      Supabase                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Auth         │  │ Database     │  │ Storage      │          │
│  │ (or migrate) │  │ PostgreSQL   │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└──────────────────────────────────────────────────────────────────┘
```

### What Moves to Backend

| Move TO Backend | Stay in Supabase |
|-----------------|------------------|
| Permission checks | User authentication |
| Module publish workflow | Simple CRUD (with RLS) |
| XP/progress calculations | Real-time subscriptions |
| Admin operations | File storage |
| External API integrations | Read queries for public data |
| Audit logging | |

### Permission Service Design

```typescript
// backend/src/services/permissions.ts

interface Permission {
  action: 'read' | 'write' | 'delete' | 'admin';
  resource: 'module' | 'topic' | 'task' | 'user' | 'progress';
  resourceId?: string;
}

interface PermissionContext {
  user: User;
  role: Role;
  enrollment?: Enrollment;
  ownership?: Ownership;
}

// Single source of truth for ALL permission checks
export async function check(ctx: PermissionContext, permission: Permission): Promise<boolean> {
  switch (permission.resource) {
    case 'module':
      return checkModulePermission(ctx, permission);
    case 'topic':
      return checkTopicPermission(ctx, permission);
    case 'task':
      return checkTaskPermission(ctx, permission);
    case 'progress':
      return checkProgressPermission(ctx, permission);
    default:
      return false;
  }
}

// Example: Module permission logic
async function checkModulePermission(ctx: PermissionContext, perm: Permission): Promise<boolean> {
  const { action, resourceId } = perm;

  // Admins can do everything
  if (ctx.role === 'admin') return true;

  // Editors can manage curriculum
  if (ctx.role === 'editor' && ['read', 'write'].includes(action)) return true;

  // Users can read published modules
  if (action === 'read') {
    const module = await db.modules.findUnique({ where: { id: resourceId } });
    return module?.is_published === true;
  }

  // Module owner can edit drafts
  if (action === 'write' && ctx.ownership?.moduleId === resourceId) {
    const module = await db.modules.findUnique({ where: { id: resourceId } });
    return module?.is_draft === true;
  }

  return false;
}
```

### API Design

```typescript
// backend/src/routes/modules.ts

router.post('/modules', requirePermission('write', 'module'), async (req, res) => {
  // Permission already checked by middleware
  const module = await moduleService.create({
    ...req.body,
    created_by: req.user.id
  });
  res.json(module);
});

router.patch('/modules/:id/publish', requirePermission('admin', 'module'), async (req, res) => {
  // Publish workflow with validation
  const result = await moduleService.publish(req.params.id);
  res.json(result);
});

router.get('/modules/:id/progress', requirePermission('read', 'progress'), async (req, res) => {
  // Complex progress query
  const progress = await progressService.calculateForUser(req.user.id, req.params.id);
  res.json(progress);
});
```

---

## Implementation Roadmap

### Phase 1: Backend Foundation (1-2 weeks)

1. **Set up backend service**
   - Choose stack: Node.js + Fastify/Express or Go or Python
   - Project structure (layered architecture)
   - CI/CD pipeline
   - Development environment

2. **Migrate or sync auth**
   - Option A: Keep Supabase Auth, validate tokens in backend
   - Option B: Migrate to Auth0/Clerk/Supabase managed auth

3. **Create permission service**
   - Define roles (admin, editor, user)
   - Implement permission check functions
   - Add audit logging

### Phase 2: Move Complex Operations (1-2 weeks)

1. **Module publish workflow**
   - Validation before publishing
   - Cascade operations
   - Notifications

2. **Progress calculation**
   - XP awards
   - Completion tracking
   - Leaderboard updates

3. **Admin operations**
   - User management
   - Module management
   - Analytics

### Phase 3: Integration Layer (1 week)

1. **External APIs**
   - GitHub integration for labs
   - Email notifications
   - Webhooks

2. **Caching strategy**
   - Redis for frequent queries
   - Invalidate on data changes

### Phase 4: Polish (Ongoing)

1. **Performance optimization**
   - Query optimization
   - Connection pooling
   - Response caching

2. **Monitoring**
   - Error tracking (Sentry)
   - APM (Datadog/New Relic)
   - Logging aggregation

---

## Technology Recommendations

### Backend Stack Options

| Stack | Pros | Cons |
|-------|------|------|
| **Node.js + Fastify** | Fast, familiar, good ecosystem | TypeScript can get messy |
| **Node.js + NestJS** | Structured, DI, great for larger apps | Heavy for simple needs |
| **Go** | Performant, simple, great for concurrent | Smaller ecosystem, harder to hire |
| **Python + FastAPI** | Async, great for data/ML | Less opinionated |

**Recommendation:** Node.js + Fastify or NestJS for RootCamp (TypeScript throughout)

### Infrastructure Options

| Option | Cost | Complexity | Best For |
|--------|------|------------|----------|
| **Vercel Functions** | Free tier | Low | Small scale, Serverless |
| **Railway** | Usage-based | Low | Startups, Quick deploy |
| **AWS ECS/Fargate** | Variable | High | Production at scale |
| **Docker + VPS** | $10-50/mo | Medium | Full control |

**Recommendation:** Railway or Vercel for start, migrate as needed

---

## Cost Analysis

### Current (Supabase Only)

| Service | Cost |
|---------|------|
| Supabase Pro | ~$25/month |
| **Total** | ~$25/month |

### With Dedicated Backend

| Service | Cost |
|---------|------|
| Supabase Pro | ~$25/month |
| Backend hosting | ~$10-50/month |
| **Total** | ~$35-75/month |

**Trade-off:** Higher cost for better architecture, maintainability, and ability to handle complex permissions.

---

## Decision Matrix

| Criteria | Supabase Only | Dedicated Backend |
|----------|---------------|-------------------|
| Time to implement | ★★★★★ | ★★☆☆☆ |
| Permission complexity | ★★☆☆☆ | ★★★★★ |
| Testability | ★★☆☆☆ | ★★★★★ |
| Maintainability | ★★☆☆☆ | ★★★★★ |
| Infrastructure cost | ★★★★★ | ★★★☆☆ |
| Scaling flexibility | ★★★☆☆ | ★★★★★ |
| Audit capability | ★★☆☆☆ | ★★★★★ |

**For RootCamp with complex permissions → Dedicated Backend**

---

## Conclusion & Recommendation

Given that your primary pain point is **complex permissions**, and you're already using Supabase Edge Functions (which suggests you're comfortable with server-side logic), the recommended approach is:

### Immediate Actions (This Week)
1. Document all current permission requirements
2. Map them to RLS policies vs edge functions
3. Identify gaps where logic is in the client

### Short-term (1-2 weeks)
1. Set up a thin backend service (Node.js + Express/Fastify)
2. Move permission checks to backend
3. Keep Supabase as data layer
4. Use Supabase Auth (validate JWTs in backend)

### Medium-term (1 month)
1. Migrate complex business logic (progress calc, XP)
2. Add admin operations to backend
3. Implement proper audit logging
4. Add caching layer

### The Key Insight

**Don't move data — move logic.**

Keep Supabase for what it's good at (storage, auth, real-time). Add a backend for what it's good at (encapsulating logic, permissions, integrations).

This gives you the best of both worlds: Supabase's excellent data layer with the architecture of a dedicated backend.

---

## Appendix: Migration Checklist

If you decide to move forward:

- [ ] Choose backend stack (Node/Go/Python)
- [ ] Set up project structure
- [ ] Configure CI/CD
- [ ] Set up development environment
- [ ] Implement auth sync strategy
- [ ] Create permission service
- [ ] Migrate edge functions → backend endpoints
- [ ] Add audit logging
- [ ] Set up monitoring
- [ ] Document API
- [ ] Update client to use new API
- [ ] Test everything
- [ ] Deploy to staging
- [ ] User acceptance testing
- [ ] Deploy to production