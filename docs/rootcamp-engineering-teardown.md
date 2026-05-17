# RootCamp — Principal Engineer Teardown & Product Roadmap

> **Product Summary**: RootCamp is an interactive Linux learning platform that runs a real x86
> Linux emulator (v86) inside a Web Worker and grades shell tasks via a serial-port injection
> protocol. Users work through Modules → Topics → Tasks in a split-pane UI; admins build
> content through a CMS editor. The stack is React + Vite + TanStack Query + Zustand + Supabase.

---

## Part 1 — Systemic Technical Debt & Bugs

### 1.1 CRITICAL — `QueryClient` Instantiated Inside a Component Body

**File**: `app/provider.tsx`

```tsx
// CURRENT — BUG: new QueryClient() is created on every render
const queryClient = new QueryClient();
export const AppProvider = ({ children }) => (
  <QueryClientProvider client={queryClient}>…</QueryClientProvider>
);
```

The singleton already exists in `lib/react-query.ts` but is never used. Every `AppProvider`
re-render (triggered by any auth state change) silently blows away the entire query cache.

**Fix** — use the pre-built singleton:

```tsx
// app/provider.tsx
import { queryClient } from '@/lib/react-query';

export const AppProvider = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>{children}</AuthProvider>
  </QueryClientProvider>
);
```

---

### 1.2 CRITICAL — Non-Atomic `saveModuleFull` (Data Corruption Risk)

**File**: `features/modules/api/save-module.ts`

The function fires 5–6+ sequential Supabase calls with no transaction. A network failure
between the "upsert topics" and "upsert tasks" steps leaves the database in a partially
written state — tasks from deleted topics survive, or new tasks disappear.

**Fix** — move orchestration to a Postgres RPC function:

```sql
-- supabase/migrations/XXXX_save_module_full.sql
CREATE OR REPLACE FUNCTION save_module_full(
  p_module    jsonb,
  p_user_id   uuid
) RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  t  jsonb;
  tk jsonb;
BEGIN
  -- Upsert module row
  INSERT INTO modules (id, slug, title, difficulty, type, category, tags,
                       xp_reward, is_published, updated_by)
    SELECT (p_module->>'id'), (p_module->>'slug'), (p_module->>'title'),
           (p_module->>'difficulty'), (p_module->>'type'), (p_module->>'category'),
           ARRAY(SELECT jsonb_array_elements_text(p_module->'tags')),
           (p_module->>'xp_reward')::int, (p_module->>'is_published')::bool, p_user_id
  ON CONFLICT (id) DO UPDATE
    SET slug=EXCLUDED.slug, title=EXCLUDED.title, difficulty=EXCLUDED.difficulty,
        type=EXCLUDED.type, category=EXCLUDED.category, tags=EXCLUDED.tags,
        xp_reward=EXCLUDED.xp_reward, is_published=EXCLUDED.is_published,
        updated_by=EXCLUDED.updated_by, updated_at=now();

  -- Delete orphaned topics (cascade deletes their tasks via FK)
  DELETE FROM topics
    WHERE module_id = (p_module->>'id')
      AND id NOT IN (
        SELECT jsonb_array_elements(p_module->'topics')->>'id'
      );

  -- Upsert each topic and its tasks
  FOR t IN SELECT * FROM jsonb_array_elements(p_module->'topics') LOOP
    INSERT INTO topics (id, module_id, title, content, order_index, updated_by)
      VALUES (t->>'id', p_module->>'id', t->>'title', t->>'content',
              (t->>'order_index')::int, p_user_id)
    ON CONFLICT (id) DO UPDATE
      SET title=EXCLUDED.title, content=EXCLUDED.content,
          order_index=EXCLUDED.order_index, updated_by=EXCLUDED.updated_by,
          updated_at=now();

    -- Delete orphaned tasks for this topic
    DELETE FROM tasks WHERE topic_id = (t->>'id')
      AND id NOT IN (SELECT jsonb_array_elements(t->'tasks')->>'id');

    FOR tk IN SELECT * FROM jsonb_array_elements(t->'tasks') LOOP
      INSERT INTO tasks (id, topic_id, title, description, verify_command,
                         setup_script, cleanup_script, has_setup, order_index)
        VALUES (tk->>'id', t->>'id', tk->>'title', tk->>'description',
                tk->>'verify_command', tk->>'setup_script', tk->>'cleanup_script',
                (tk->>'has_setup')::bool, (tk->>'order_index')::int)
      ON CONFLICT (id) DO UPDATE
        SET title=EXCLUDED.title, description=EXCLUDED.description,
            verify_command=EXCLUDED.verify_command, setup_script=EXCLUDED.setup_script,
            cleanup_script=EXCLUDED.cleanup_script, has_setup=EXCLUDED.has_setup,
            order_index=EXCLUDED.order_index, updated_at=now();
    END LOOP;
  END LOOP;
END;
$$;
```

```ts
// features/modules/api/save-module.ts — simplified client
export const saveModuleFull = async ({ mod, userId }: SaveModuleDTO) => {
  const { error } = await supabase.rpc('save_module_full', {
    p_module: mod as any,
    p_user_id: userId,
  });
  if (error) throw error;
};
```

---

### 1.3 HIGH — N+1 Query in `getModuleBySlug`

**File**: `features/modules/api/get-module-by-slug.ts`

Two round-trips to Supabase: one for the module, one for its topics+tasks. Postgres can
return this in a single JOIN.

```ts
export const getModuleBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(*, tasks(*))')  // single round-trip
    .eq('slug', slug)
    .eq('is_published', true)          // guard: don't expose unpublished data
    .order('order_index', { referencedTable: 'topics', ascending: true })
    .order('order_index', { referencedTable: 'tasks', ascending: true })
    .single();

  if (error || !data) throw new Error('Module not found');
  return { modData: data, topicsData: data.topics ?? [] };
};
```

---

### 1.4 HIGH — `useLabUIStore.setIsRunning` Calls `getState()` at Runtime

**File**: `features/modules/lab/store/lab-ui-store.ts`

```ts
// BUG: reads stale state captured at store-definition time
setIsRunning: (running) => set({
  isRunning: running,
  termStats: running ? useLabUIStore.getState().termStats : null
}),
```

`useLabUIStore.getState()` here executes during the store initializer closure,
not inside the `set` callback, so it reads whatever state existed when the module loaded.

**Fix**:

```ts
setIsRunning: (running) =>
  set((state) => ({
    isRunning: running,
    termStats: running ? state.termStats : null,
  })),
```

---

### 1.5 HIGH — Client-Side Module IDs Collide Under Concurrency

**File**: `features/modules/api/create-draft-module.ts`

```ts
const newId = `mod_${Date.now()}`;  // two admins click simultaneously → same ID
```

**Fix** — generate a proper UUID client-side (already available via `crypto.randomUUID()`):

```ts
export const createDraftModule = async (userId: string) => {
  const id   = crypto.randomUUID();
  const slug = `new-module-${id.slice(0, 8)}`;
  // …
};
```

Apply the same fix to `addTopic` and `createDefaultTask` in `useModuleEditor.ts`.

---

### 1.6 HIGH — Progress Always 0 on Module List

**File**: `features/modules/list/components/modules-list.tsx`

`usePublishedModules` fetches modules without topics/tasks, so no progress can ever be
computed. The progress bar renders `width: 5%` (the enforced minimum) for every module.

**Fix** — add a Postgres view that aggregates progress per user:

```sql
CREATE OR REPLACE VIEW user_module_progress AS
  SELECT
    m.id AS module_id,
    up.user_id,
    COUNT(t.id)    AS total_tasks,
    COUNT(up.task_id) FILTER (WHERE up.status = 'passed') AS passed_tasks,
    ROUND(
      COUNT(up.task_id) FILTER (WHERE up.status = 'passed') * 100.0
      / NULLIF(COUNT(t.id), 0)
    ) AS progress_pct
  FROM modules m
  JOIN topics    tp ON tp.module_id = m.id
  JOIN tasks     t  ON t.topic_id   = tp.id
  LEFT JOIN user_progress up ON up.task_id = t.id AND up.user_id = auth.uid()
  WHERE m.is_published = true
  GROUP BY m.id, up.user_id;
```

```ts
// features/modules/api/get-published-modules.ts
export const getPublishedModules = async (): Promise<ModuleData[]> => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, user_module_progress!inner(progress_pct)')
    .eq('is_published', true)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []).map(m => ({
    ...m,
    progress: m.user_module_progress?.[0]?.progress_pct ?? 0,
  }));
};
```

---

### 1.7 MEDIUM — `HeadlessGrader` Buffer Grows Unbounded

**File**: `features/modules/lab/utils/headless-grader.ts`

If the serial port sends output without a newline (stuck boot, heavy long-running command),
`this.buffer` accumulates indefinitely. At 4 bytes/char this is ~4 MB after 1M chars —
enough to cause a GC pause in the main thread.

**Fix** — cap the buffer:

```ts
private readonly MAX_BUFFER = 64_000; // ~64 KB

public handleSerialOutput(char: string) {
  this.buffer += char;
  // Safety cap: keep only the tail (most recent output has the grader marker)
  if (this.buffer.length > this.MAX_BUFFER) {
    this.buffer = this.buffer.slice(-this.MAX_BUFFER);
  }
  if (this.buffer.includes('\n')) {
    this.processBuffer();
  }
}
```

---

### 1.8 MEDIUM — `frame.ts` Uses `new Function()` (eval Equivalent)

**File**: `utils/frame.ts`

The `evalExpression` helper calls `Function("use strict; return (" + expr + ")()")` on every
ResizeObserver tick. This bypasses CSP `script-src` in strict deployments and runs string
evaluation on every pixel resize.

**Fix** — replace with a purpose-built expression parser for the subset of syntax used
(`N%`, `100% - N`, `50% + N`):

```ts
function evalExpression({ expr, width, height }: { expr: string; width: number; height: number }) {
  // Supported forms: "N", "N%", "100% - N", "N% + M", "100% - N% + M"
  const resolved = expr
    .replace(/(\d+(?:\.\d+)?)%/g, (_, n) => String((parseFloat(n) / 100) * width))
    .replace(/height/g, String(height))
    .replace(/width/g,  String(width));

  // Only allow +/-/* on numbers — safe arithmetic subset
  const safe = /^[\d\s.+\-*/()]+$/.test(resolved);
  if (!safe) return 0;

  // Parse with a simple recursive descent instead of eval
  return parseArith(resolved);
}

// Tiny recursive descent for +/-/* on numeric tokens (no eval)
function parseArith(s: string): number {
  const tokens = s.trim().split(/\s*([\+\-\*\/\(\)])\s*/).filter(Boolean);
  let pos = 0;
  function num(): number {
    if (tokens[pos] === '(') { pos++; const v = add(); pos++; return v; }
    return parseFloat(tokens[pos++]) || 0;
  }
  function add(): number {
    let l = num();
    while (tokens[pos] === '+' || tokens[pos] === '-') {
      const op = tokens[pos++];
      l = op === '+' ? l + num() : l - num();
    }
    return l;
  }
  return add();
}
```

---

### 1.9 MEDIUM — No Error Boundaries in the React Tree

No `<ErrorBoundary>` wraps any route. A crash in `InteractiveLab` (e.g., emulator Worker
crash) renders a blank white screen with no recovery path.

**Fix**:

```tsx
// components/error-boundary.tsx
import { Component, type ReactNode } from 'react';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return this.props.fallback ?? (
        <div className="flex flex-col items-center justify-center h-screen gap-4 text-destructive font-mono">
          <p className="text-sm opacity-60">SYSTEM FAULT</p>
          <p className="text-lg font-bold">{this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })}
                  className="text-xs underline opacity-60">
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

Wrap each route:

```tsx
// app/router.tsx
{ path: '/module/:slug', element: (
  <ErrorBoundary fallback={<LabCrashScreen />}>
    <InteractiveLabRoute />
  </ErrorBoundary>
)}
```

---

### 1.10 LOW — `confirm()` Dialogs Block the Main Thread

`useCourseEditorDashboard` and `useModuleEditor` use `window.confirm()` for delete
confirmations. This is a synchronous main-thread block, preventing frame renders.

**Fix** — replace with a headless confirmation dialog:

```tsx
// components/confirm-dialog.tsx  (uses @ark-ui/react/dialog)
import { Dialog } from '@ark-ui/react/dialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, description, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={({ open }) => !open && onCancel()}>
      <Dialog.Backdrop className="fixed inset-0 bg-black/60 z-50" />
      <Dialog.Positioner className="fixed inset-0 flex items-center justify-center z-50">
        <Dialog.Content className="bg-card border border-border rounded-xl p-6 w-full max-w-sm shadow-xl">
          <Dialog.Title className="font-semibold text-foreground mb-2">{title}</Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground mb-6">{description}</Dialog.Description>
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={onCancel}>Cancel</Button>
            <Button variant="destructive" onClick={onConfirm}>Delete</Button>
          </div>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  );
}
```

---

## Part 2 — Performance Upgrades

### 2.1 Lazy-Load All Routes

Zero route-level code splitting exists. The entire app ships in one bundle on first load.

```tsx
// app/router.tsx
import { lazy, Suspense } from 'react';

const InteractiveLabRoute = lazy(() => import('@/features/modules/routes/interactive-lab-route'));
const CourseEditorRoute   = lazy(() => import('@/features/modules/routes/course-editor-route'));
const AdminDashboard      = lazy(() => import('@/features/admin/routes/AdminDashboard'));

// Wrap with:
element: (
  <Suspense fallback={<FullScreenLoader />}>
    <InteractiveLabRoute />
  </Suspense>
)
```

The v86 emulator worker bundle is the heaviest asset (~6 MB). Its loading should be deferred
until the user actually clicks "Connect", not at lab mount time.

---

### 2.2 Debounce Draft Persistence in `useModuleEditor`

Every keystroke triggers a `JSON.stringify` of the entire module tree and a `localStorage.setItem`.
For a module with 20 topics × 10 tasks this is ~50–100 KB serialized on every character typed.

```ts
// useModuleEditor.ts — replace the bare useEffect with a debounced version
import { useDebouncedCallback } from 'use-debounce';

const persistDraft = useDebouncedCallback((current: ModuleData) => {
  const currentStr = JSON.stringify(current);
  const initialStr = JSON.stringify(initialModule);
  if (currentStr !== initialStr) {
    localStorage.setItem(DRAFT_KEY, currentStr);
  } else {
    localStorage.removeItem(DRAFT_KEY);
  }
}, 800); // 800 ms debounce

useEffect(() => {
  if (mod) persistDraft(mod);
}, [mod]);
```

---

### 2.3 Memoize `UIModuleData` Transformation Correctly

**File**: `features/modules/lab/hooks/useLabModuleData.ts`

The `useMemo` recomputes when `optimisticProgress` changes, which happens on every task grade.
Since the transform iterates over every topic and task, this is O(topics × tasks) on each
grade action. Separate the "shape" memoization from the "status overlay" step:

```ts
// Stable module shape — only recomputes when raw DB data changes
const moduleShape = useMemo(() => {
  if (!moduleRawData) return null;
  const { modData, topicsData } = moduleRawData;
  return {
    ...modData,
    topics: (topicsData ?? []).map((topic: any) => ({
      ...topic,
      tasks: (topic.tasks ?? [])
        .sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0)),
    })),
  };
}, [moduleRawData]);

// Status overlay — cheap O(n) merge of flat progress map
const moduleData = useMemo<UIModuleData | null>(() => {
  if (!moduleShape) return null;
  const progress = { ...progressData, ...optimisticProgress };
  return {
    ...moduleShape,
    topics: moduleShape.topics.map(topic => ({
      ...topic,
      tasks: topic.tasks.map(task => ({
        ...task,
        status: progress[task.id] ?? 'pending',
      })),
    })),
  };
}, [moduleShape, progressData, optimisticProgress]);
```

---

### 2.4 Cache Published Modules with `staleTime`

Published module content rarely changes. Currently every page visit re-fetches the list.

```ts
// features/modules/api/get-published-modules.ts
export const getPublishedModulesQueryOptions = () =>
  queryOptions({
    queryKey: ['publishedModules'],
    queryFn:  getPublishedModules,
    staleTime: 5 * 60 * 1000,  // 5 minutes
    gcTime:    30 * 60 * 1000, // 30 minutes in background cache
  });
```

---

## Part 3 — Architecture Improvements

### 3.1 Introduce an `editor` Role (RBAC Expansion)

The database schema has `user_role: "user" | "editor" | "admin"` but the app only checks
`role === 'admin'` everywhere. The `editor` role exists in the enum but is dead code.
Wire it up so content creators can edit courses without full admin access:

```tsx
// features/auth/components/admin-route.tsx → rename to protected-route.tsx
interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { role, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!role || !allowedRoles.includes(role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

// router.tsx
{
  path: '/admin-dashboard/courses',
  element: (
    <ProtectedRoute allowedRoles={['admin', 'editor']}>
      <CourseEditorRoute />
    </ProtectedRoute>
  ),
}
```

---

### 3.2 Extract `LinuxEmulatorManager` Event Types

The `EmulatorEvent` type in `lib/emulator-manager.ts` is a plain string union with no
payload type information. Add a typed event map:

```ts
// lib/emulator-manager.ts
export interface EmulatorEventMap {
  serial0_output: string;
  serial1_output: string;
  stats: Stats;
  state_saved: ArrayBuffer;
  error: ErrorEvent;
}

export type EmulatorEvent = keyof EmulatorEventMap;

export class LinuxEmulatorManager {
  on<E extends EmulatorEvent>(event: E, cb: (data: EmulatorEventMap[E]) => void): void {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event)!.push(cb as (data: any) => void);
  }
  off<E extends EmulatorEvent>(event: E, cb: (data: EmulatorEventMap[E]) => void): void {
    const cbs = this.listeners.get(event);
    if (cbs) {
      const i = cbs.indexOf(cb as (data: any) => void);
      if (i > -1) cbs.splice(i, 1);
    }
  }
}
```

---

### 3.3 Add a Toast Notification Layer

`lib/react-query.ts` has a commented-out `toast.error(error.message)` placeholder.
Global query/mutation errors are currently swallowed silently (only `console.error`).

```bash
npm install sonner
```

```tsx
// app/provider.tsx
import { Toaster } from 'sonner';

export const AppProvider = ({ children }) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      {children}
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--foreground))',
          },
        }}
      />
    </AuthProvider>
  </QueryClientProvider>
);

// lib/react-query.ts
import { toast } from 'sonner';
const handleGlobalError = (error: Error) => {
  toast.error(error.message, { duration: 4000 });
};
```

---

## Part 4 — New High-Impact Features

### 4.1 Lab State Persistence (Save/Restore VM Snapshot)

**Value**: The single biggest UX pain point. When a user closes the lab tab, the entire
Linux VM state is lost. They have to re-boot, re-login, and redo every setup step.

The `LinuxEmulatorManager` already exposes `saveState()` and `loadState(buffer)`. The
worker sends back an `ArrayBuffer` on `state_saved`. We need to:

1. Pipe the snapshot to Supabase Storage.
2. Restore it on next visit.

**Implementation**:

```sql
-- migration: add snapshot column to user_progress or a new table
CREATE TABLE user_lab_snapshots (
  user_id    uuid REFERENCES profiles(id) ON DELETE CASCADE,
  module_id  text REFERENCES modules(id)  ON DELETE CASCADE,
  snapshot_path text NOT NULL,
  saved_at   timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, module_id)
);
```

```ts
// features/modules/lab/hooks/useLabSnapshot.ts
import { supabase } from '@/lib/supabase';

export function useLabSnapshot(userId: string, moduleId: string) {
  const save = async (manager: LinuxEmulatorManager) => {
    // 1. Trigger save — manager fires state_saved event with ArrayBuffer
    return new Promise<void>((resolve, reject) => {
      const onSaved = async (buffer: ArrayBuffer) => {
        manager.off('state_saved', onSaved);
        try {
          const path = `snapshots/${userId}/${moduleId}.v86state`;
          const { error } = await supabase.storage
            .from('lab-snapshots')
            .upload(path, buffer, {
              contentType: 'application/octet-stream',
              upsert: true,
            });
          if (error) throw error;

          await supabase.from('user_lab_snapshots').upsert({
            user_id: userId, module_id: moduleId, snapshot_path: path,
          }, { onConflict: 'user_id, module_id' });

          resolve();
        } catch (e) { reject(e); }
      };
      manager.on('state_saved', onSaved);
      manager.saveState();
    });
  };

  const restore = async (manager: LinuxEmulatorManager) => {
    const { data: snap } = await supabase
      .from('user_lab_snapshots')
      .select('snapshot_path')
      .eq('user_id', userId)
      .eq('module_id', moduleId)
      .maybeSingle();

    if (!snap) return false;

    const { data: blob } = await supabase.storage
      .from('lab-snapshots')
      .download(snap.snapshot_path);

    if (!blob) return false;
    manager.loadState(await blob.arrayBuffer());
    return true;
  };

  return { save, restore };
}
```

Wire a "Save Progress" button in `TerminalPanel` that calls `useLabSnapshot.save()`.
On `useEmulatorManager` mount, attempt `useLabSnapshot.restore()` before showing the
"Connect" button.

---

### 4.2 XP & Gamification System

**Value**: Core retention mechanic. Users currently earn XP but there is no profile page,
leaderboard, or streak system to make it visible.

**Schema additions**:

```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS
  username     text UNIQUE,
  display_name text,
  avatar_url   text,
  total_xp     int  DEFAULT 0,
  current_streak int DEFAULT 0,
  longest_streak int DEFAULT 0,
  last_active_date date;

CREATE TABLE xp_ledger (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    uuid REFERENCES profiles(id) ON DELETE CASCADE,
  amount     int  NOT NULL,
  reason     text NOT NULL,  -- 'task_pass', 'module_complete', 'streak_bonus'
  module_id  text REFERENCES modules(id),
  task_id    text REFERENCES tasks(id),
  earned_at  timestamptz DEFAULT now()
);

-- Trigger: update total_xp on xp_ledger insert
CREATE OR REPLACE FUNCTION update_total_xp() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE profiles SET total_xp = total_xp + NEW.amount WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_xp_total AFTER INSERT ON xp_ledger
  FOR EACH ROW EXECUTE FUNCTION update_total_xp();
```

**Client integration** — award XP when task passes:

```ts
// features/modules/lab/hooks/useLabModuleData.ts
const awardXp = async (taskId: string) => {
  const task = moduleData?.topics.flatMap(t => t.tasks).find(t => t.id === taskId);
  if (!task || !user) return;

  // Check if this is the last task in the module
  const allTasks = moduleData?.topics.flatMap(t => t.tasks) ?? [];
  const isModuleComplete = allTasks.every(t =>
    t.id === taskId ? true : t.status === 'passed'
  );

  await supabase.from('xp_ledger').insert([
    { user_id: user.id, amount: 10, reason: 'task_pass', task_id: taskId },
    ...(isModuleComplete
      ? [{ user_id: user.id, amount: (moduleData!.xp_reward ?? 50), reason: 'module_complete', module_id: moduleData!.id }]
      : [])
  ]);
};

const updateTaskStatus = (taskId: string, status: 'pending' | 'passed' | 'failed') => {
  setOptimisticProgress(prev => ({ ...prev, [taskId]: status }));
  if (status === 'passed') {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    awardXp(taskId);  // ← new
  }
  if (user && status !== 'pending' && !permanentlyPassed.has(taskId)) {
    saveProgress.mutate({ userId: user.id, taskId, status });
  }
};
```

**Leaderboard view**:

```sql
CREATE OR REPLACE VIEW public_leaderboard AS
  SELECT
    p.id,
    p.display_name,
    p.avatar_url,
    p.total_xp,
    p.current_streak,
    RANK() OVER (ORDER BY p.total_xp DESC) AS rank
  FROM profiles p
  WHERE p.total_xp > 0
  ORDER BY p.total_xp DESC
  LIMIT 100;
```

---

### 4.3 AI-Powered Hint System

**Value**: The biggest learning blocker is students getting stuck with no guidance.
Integrate Claude via Anthropic API as a contextual "instructor" that knows the exact
task the user is working on and their terminal history.

**Architecture**:

```
User clicks "Get Hint"
      ↓
POST /api/hint (Supabase Edge Function)
      ↓
  Task description + verify_command + last N lines of terminal
      ↓
 Claude claude-sonnet-4-5 (streaming response)
      ↓
 Hint panel in lab UI (progressive disclosure: hint 1 → hint 2 → solution)
```

**Edge Function**:

```ts
// supabase/functions/get-hint/index.ts
import Anthropic from 'npm:@anthropic-ai/sdk';

const client = new Anthropic();

Deno.serve(async (req) => {
  const { taskDescription, verifyCommand, terminalLines, hintLevel } = await req.json();

  const stream = client.messages.stream({
    model: 'claude-sonnet-4-5',
    max_tokens: 300,
    system: `You are a Linux instructor. Give a ${
      hintLevel === 1 ? 'vague directional' :
      hintLevel === 2 ? 'specific conceptual' :
      'step-by-step'
    } hint. Never give the exact answer unless hintLevel === 3.
    The task is graded by: ${verifyCommand}
    Respond in 2–4 sentences maximum. Use markdown.`,
    messages: [{
      role: 'user',
      content: `Task: ${taskDescription}\n\nRecent terminal output:\n${terminalLines.slice(-20).join('\n')}\n\nHint level: ${hintLevel}`,
    }],
  });

  return new Response(stream.toReadableStream(), {
    headers: { 'Content-Type': 'text/event-stream' },
  });
});
```

**Client component**:

```tsx
// features/modules/lab/components/hint-panel.tsx
interface HintPanelProps {
  task: UITask;
  terminalHistory: string[];
}

export function HintPanel({ task, terminalHistory }: HintPanelProps) {
  const [hintLevel, setHintLevel] = useState(0);
  const [hintText, setHintText] = useState('');
  const [loading, setLoading] = useState(false);

  const requestHint = async (level: number) => {
    setLoading(true);
    setHintText('');
    setHintLevel(level);

    const { data: { session } } = await supabase.auth.getSession();

    const resp = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-hint`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          taskDescription: task.description,
          verifyCommand: task.verify_command,
          terminalLines: terminalHistory,
          hintLevel: level,
        }),
      }
    );

    const reader = resp.body!.getReader();
    const decoder = new TextDecoder();
    let acc = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      // Parse SSE data lines
      for (const line of chunk.split('\n')) {
        if (line.startsWith('data: ')) {
          try {
            const evt = JSON.parse(line.slice(6));
            if (evt.type === 'content_block_delta') {
              acc += evt.delta.text ?? '';
              setHintText(acc);
            }
          } catch { /* skip non-JSON lines */ }
        }
      }
    }
    setLoading(false);
  };

  return (
    <div className="mt-4 border border-cyan-900/40 rounded-lg p-4 bg-cyan-950/20">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[11px] font-orbitron text-cyan-500 uppercase tracking-widest">
          Instructor AI
        </span>
        <div className="flex gap-1 ml-auto">
          {[1, 2, 3].map(level => (
            <Button
              key={level}
              variant="secondary"
              shape="flat"
              onClick={() => requestHint(level)}
              disabled={loading}
              className={`!px-3 !py-1 text-[11px] !mb-0 ${hintLevel === level ? 'text-cyan-400' : ''}`}
            >
              Hint {level}
            </Button>
          ))}
        </div>
      </div>
      {hintText && (
        <div className="text-sm text-cyan-100/80">
          <MarkdownRenderer content={hintText} />
        </div>
      )}
      {loading && <div className="text-xs text-cyan-500 animate-pulse">Thinking...</div>}
    </div>
  );
}
```

---

### 4.4 User Profile & Learning Dashboard

**Value**: Gives learners a sense of identity and achievement. Currently the app has no
profile page at all — the only identity signal is the `ProfileMenu` avatar.

**Route**: `/profile` (public) and `/profile/me` (self, shows private stats)

**Schema** — add username + onboarding:

```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS
  username       text UNIQUE,
  bio            text,
  github_handle  text,
  joined_cohort  text;   -- e.g. "2025-Q1"
```

**Page structure**:

```tsx
// features/profile/routes/profile-route.tsx
export default function ProfileRoute() {
  const { username } = useParams<{ username: string }>();
  const { data: profile } = useProfileByUsername(username);
  const { data: completedModules } = useUserCompletedModules(profile?.id);

  return (
    <div className="min-h-screen bg-[#020611] text-cyan-50 font-exo">
      <Navbar />
      <main className="container mx-auto pt-28 pb-20 px-4">

        {/* Hero */}
        <div className="flex items-start gap-8 mb-12">
          <Avatar className="w-20 h-20 border-2 border-cyan-500/30" />
          <div>
            <h1 className="text-3xl font-orbitron font-bold text-white">{profile?.display_name}</h1>
            <p className="text-cyan-500 font-mono text-sm mt-1">@{profile?.username}</p>
            <p className="text-cyan-100/60 text-sm mt-3 max-w-lg">{profile?.bio}</p>
          </div>
          <div className="ml-auto grid grid-cols-3 gap-6 text-center">
            <StatCard label="Total XP"       value={profile?.total_xp} />
            <StatCard label="Day Streak"     value={profile?.current_streak} suffix="🔥" />
            <StatCard label="Missions Done"  value={completedModules?.length} />
          </div>
        </div>

        {/* Completed Modules */}
        <section>
          <h2 className="font-orbitron text-sm tracking-widest text-cyan-500 uppercase mb-6">
            Secured Missions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedModules?.map(mod => (
              <CompletedModuleBadge key={mod.id} module={mod} />
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}
```

---

### 4.5 Challenge Mode (Timed Tasks)

**Value**: Differentiates the `CHALLENGE` module type (already in the schema) from `GUIDED`.
Currently both types render identically.

**Implementation**:

Add a `time_limit_seconds` column to `tasks`:

```sql
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS time_limit_seconds int;
```

In the lab UI, detect `module.type === 'CHALLENGE'` and mount a countdown:

```tsx
// features/modules/lab/components/challenge-timer.tsx
export function ChallengeTimer({
  limitSeconds,
  onExpire,
}: { limitSeconds: number; onExpire: () => void }) {
  const [remaining, setRemaining] = useState(limitSeconds);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) { onExpire(); clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onExpire]);

  const pct = (remaining / limitSeconds) * 100;
  const color = pct > 50 ? 'text-emerald-400' : pct > 20 ? 'text-amber-400' : 'text-red-400';

  return (
    <div className={`font-orbitron text-lg font-bold tabular-nums ${color}`}>
      {String(Math.floor(remaining / 60)).padStart(2, '0')}:
      {String(remaining % 60).padStart(2, '0')}
    </div>
  );
}
```

When the timer expires, call `updateTaskStatus(activeTask.id, 'failed')`.

---

### 4.6 Module Bookmarking (Wire Up the Existing UI)

`interactive-lab.tsx` already renders `<ThumbsUp>` and `<Bookmark>` buttons with no logic.
These are dead UI. Wire them:

```sql
CREATE TABLE user_bookmarks (
  user_id    uuid REFERENCES profiles(id) ON DELETE CASCADE,
  module_id  text REFERENCES modules(id)  ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, module_id)
);
```

```ts
// features/modules/api/bookmarks.ts
export const useToggleBookmark = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, moduleId, bookmarked }: {
      userId: string; moduleId: string; bookmarked: boolean;
    }) => {
      if (bookmarked) {
        await supabase.from('user_bookmarks')
          .delete().eq('user_id', userId).eq('module_id', moduleId);
      } else {
        await supabase.from('user_bookmarks')
          .insert({ user_id: userId, module_id: moduleId });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookmarks'] }),
  });
};
```

---

## Part 5 — Execution Roadmap (Prioritized Phases)

### Phase 0 — Stability (Week 1) 🔴 Ship-Blocker Fixes

| # | Task | File | Effort |
|---|------|------|--------|
| 0.1 | Fix `QueryClient` singleton bug | `app/provider.tsx` | 5 min |
| 0.2 | Fix `setIsRunning` Zustand anti-pattern | `lab-ui-store.ts` | 10 min |
| 0.3 | Replace client-side IDs with `crypto.randomUUID()` | `create-draft-module.ts`, `useModuleEditor.ts` | 30 min |
| 0.4 | Add `HeadlessGrader` buffer cap | `headless-grader.ts` | 15 min |
| 0.5 | Add global `ErrorBoundary` to all routes | `app/router.tsx` | 1 hr |
| 0.6 | Replace `frame.ts` eval with safe arithmetic | `utils/frame.ts` | 2 hr |

---

### Phase 1 — Core Quality (Week 2–3) 🟡 High ROI

| # | Task | Effort |
|---|------|--------|
| 1.1 | Atomic `save_module_full` RPC (DB migration + client) | 1 day |
| 1.2 | Fix N+1 query in `getModuleBySlug` | 2 hr |
| 1.3 | Fix module list progress (DB view + updated API) | 1 day |
| 1.4 | Debounce draft persistence in editor | 30 min |
| 1.5 | Add `staleTime` to all queries | 1 hr |
| 1.6 | Lazy-load all routes with `React.lazy()` | 2 hr |
| 1.7 | Add Sonner toast layer and wire query error handler | 1 hr |
| 1.8 | Replace `window.confirm()` with `ConfirmDialog` | 2 hr |
| 1.9 | Memoize `UIModuleData` in two stages | 1 hr |
| 1.10 | Wire `editor` role into `ProtectedRoute` | 1 hr |

---

### Phase 2 — Feature: Lab Persistence (Week 4) 🟢 Highest UX Impact

| # | Task | Effort |
|---|------|--------|
| 2.1 | DB migration: `user_lab_snapshots` table + Supabase Storage bucket | 2 hr |
| 2.2 | Implement `useLabSnapshot` hook (save + restore) | 4 hr |
| 2.3 | Wire "Save Progress" button to `TerminalPanel` | 2 hr |
| 2.4 | Auto-restore on lab mount (before Connect button) | 2 hr |
| 2.5 | Add snapshot age indicator + "Restore saved state?" prompt | 2 hr |

---

### Phase 3 — Feature: XP & Gamification (Week 5–6) 🟢 Retention

| # | Task | Effort |
|---|------|--------|
| 3.1 | DB migrations: `xp_ledger`, `update_total_xp` trigger, `public_leaderboard` view | 1 day |
| 3.2 | Extend `profiles` schema (username, streak, XP columns) | 2 hr |
| 3.3 | Award XP on task pass and module complete | 2 hr |
| 3.4 | Build Leaderboard page `/leaderboard` | 1 day |
| 3.5 | Daily streak calculation (cron or trigger on `user_progress` insert) | 4 hr |

---

### Phase 4 — Feature: AI Hint System (Week 7) 🟢 Learning Quality

| # | Task | Effort |
|---|------|--------|
| 4.1 | Supabase Edge Function `get-hint` (streaming Anthropic API call) | 4 hr |
| 4.2 | Terminal history capture hook | 2 hr |
| 4.3 | `HintPanel` component with progressive 3-level disclosure | 4 hr |
| 4.4 | Wire into `InteractiveLab` alongside task accordion | 1 hr |
| 4.5 | Rate-limit: max 3 AI hints per task per user (DB counter) | 2 hr |

---

### Phase 5 — Feature: Profile & Challenge Mode (Week 8–9) 🔵 Product Polish

| # | Task | Effort |
|---|------|--------|
| 5.1 | Profile page `/profile/:username` | 2 days |
| 5.2 | Username claim flow (onboarding modal on first login) | 1 day |
| 5.3 | `time_limit_seconds` column on `tasks` | 1 hr |
| 5.4 | `ChallengeTimer` component + wiring | 4 hr |
| 5.5 | Wire `<Bookmark>` and `<ThumbsUp>` buttons in lab | 4 hr |
| 5.6 | Bookmarks shelf on profile page | 3 hr |

---

## Summary

| Category | Issues Found | Estimated Fix Time |
|----------|--------------|--------------------|
| Critical bugs | 3 | ~3 hrs |
| High severity | 4 | ~2 days |
| Medium severity | 3 | ~5 hrs |
| Low severity | 2 | ~2 hrs |
| Performance | 4 | ~1 day |
| Architecture | 3 | ~1 day |
| New features | 6 | ~6 weeks |

The single most impactful change is fixing the `QueryClient` singleton bug (Phase 0.1),
as it silently invalidates the entire cache on every auth event — a background corruption
most users never notice but that causes mysterious stale-data bugs and excessive network
calls. The second most impactful is moving `saveModuleFull` into a Postgres transaction
(Phase 1.1) to prevent data corruption during content authoring.

On the product side, **Lab State Persistence** (Phase 2) is the feature that will most
directly improve completion rates — losing your terminal environment on tab close is the
fastest path to a frustrated learner quitting a module.
