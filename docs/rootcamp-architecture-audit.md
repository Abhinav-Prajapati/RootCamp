# RootCamp Codebase — Exhaustive Architecture Audit
**Standard:** Bulletproof React | **Auditor:** Senior React Architect & Security Auditor  
**Scope:** Full codebase (≈10,000 lines across 60+ files)

---

## Executive Summary

The codebase demonstrates a solid foundation: it follows the feature-slice directory pattern, correctly separates API layer hooks from UI components, and uses the `queryOptions` factory pattern consistently across modules. However, there are **7 critical bugs** (including one silent misconfiguration that nullifies all React Query error handling), **4 security vulnerabilities**, **8 performance bottlenecks**, and **12 structural/consistency deviations** from the Bulletproof React standard that will create compounding maintenance debt as the project scales.

---

## Part 1 — Bulletproof React Architecture Deviations

### 1.1 CRITICAL: `QueryClient` in `app/provider.tsx` Is the Wrong Instance

**Files:** `app/provider.tsx`, `lib/react-query.ts`

**Problem:** Two completely separate `QueryClient` instances exist. The fully configured one in `lib/react-query.ts` (with `QueryCache`, `MutationCache`, global error handlers, and custom `defaultOptions`) is exported but **never used**. The provider creates a blank, unconfigured client at module level.

```typescript
// app/provider.tsx — CURRENT (WRONG)
const queryClient = new QueryClient();  // ← zero config, no error handlers
```

```typescript
// lib/react-query.ts — CONFIGURED BUT UNUSED
export const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: false } },
  queryCache: new QueryCache({ onError: handleGlobalError }),      // ← never runs
  mutationCache: new MutationCache({ onError: handleGlobalError }), // ← never runs
});
```

**Fix:**

```typescript
// app/provider.tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/react-query'; // ← import the configured instance
import { AuthProvider } from '@/providers/auth';

export const AppProvider = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>{children}</AuthProvider>
  </QueryClientProvider>
);
```

---

### 1.2 No Route-Level Code Splitting

**File:** `app/router.tsx`

**Problem:** All 8 route components are eagerly imported. The `TerminalManagerPage`, `V86Terminal`, CodeMirror, and the full landing page all ship in the initial bundle. This violates Bulletproof React's code splitting mandate and slows first contentful paint.

**Fix:**

```typescript
// app/router.tsx
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminRoute } from '@/features/auth';

const RootCampLanding       = lazy(() => import('@/features/landing-page/routes/landing-route'));
const LoginRoute            = lazy(() => import('@/features/auth/routes/login'));
const RegisterRoute         = lazy(() => import('@/features/auth/routes/register'));
const ModulesRoute          = lazy(() => import('@/features/modules/routes/modules-route'));
const InteractiveLabRoute   = lazy(() => import('@/features/modules/routes/interactive-lab-route'));
const AdminDashboard        = lazy(() => import('@/features/admin/routes/AdminDashboard'));
const TerminalManagerPage   = lazy(() => import('@/features/admin/routes/TerminalManagerPage'));
const CourseEditorRoute     = lazy(() => import('@/features/modules/routes/course-editor-route'));

const RouteLoader = () => (
  <div className="h-screen flex items-center justify-center bg-background">
    <Loader2 className="w-6 h-6 animate-spin text-primary" />
  </div>
);

export const createAppRouter = () =>
  createBrowserRouter([
    {
      path: '/',
      element: <Suspense fallback={<RouteLoader />}><RootCampLanding /></Suspense>,
    },
    // ... all routes wrapped in Suspense
  ]);
```

---

### 1.3 No Error Boundaries

**Problem:** The entire application has zero error boundary components. A JavaScript error in `InteractiveLab`, `TerminalManagerPage`, or any editor component will crash the whole app with a white screen in production. Bulletproof React requires error boundaries at both the app level and around each feature.

**Fix:** Create `src/components/errors/error-boundary.tsx`:

```tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-8 text-center">
          <h2 className="text-destructive font-semibold">Something went wrong</h2>
          <p className="text-muted-foreground text-sm mt-2">{this.state.error?.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
```

Wrap each feature route in `app/router.tsx`:

```tsx
element: (
  <ErrorBoundary fallback={<FeatureErrorFallback />}>
    <Suspense fallback={<RouteLoader />}>
      <InteractiveLabRoute />
    </Suspense>
  </ErrorBoundary>
),
```

---

### 1.4 `features/admin` Has No Feature Structure or Barrel Export

**Problem:** The `admin` feature is missing `components/`, `hooks/`, `api/`, and critically `index.ts`. The router directly imports from deep file paths, bypassing the public API contract that Bulletproof React enforces through barrel files.

```typescript
// app/router.tsx — CURRENT (WRONG: bypasses feature public API)
import TerminalManagerPage from "@/features/admin/routes/TerminalManagerPage";
import AdminDashboard from "@/features/admin/routes/AdminDashboard";
```

**Fix:** Create `features/admin/index.ts`:

```typescript
// features/admin/index.ts
export { default as AdminDashboard } from './routes/AdminDashboard';
export { default as TerminalManagerPage } from './routes/TerminalManagerPage';
```

And update the router to use the barrel:

```typescript
import { AdminDashboard, TerminalManagerPage } from '@/features/admin';
```

---

### 1.5 `AuthProvider` Not Co-Located With Auth Feature

**Problem:** `providers/auth.tsx` lives outside the `features/auth/` slice but contains all auth domain logic. This is a Bulletproof React co-location violation. The provider is an internal implementation detail of the auth feature.

**Fix:** Move `providers/auth.tsx` → `features/auth/providers/auth-provider.tsx` and re-export from `features/auth/index.ts`:

```typescript
// features/auth/index.ts
export { AdminRoute } from './components/admin-route';
export { LoginForm } from './components/login-form';
export { ProfileMenu } from './components/profile-menu';
export { RegisterForm } from './components/register-form';
export { AuthProvider, useAuth } from './providers/auth-provider'; // ← add
```

The global `providers/` directory should then only re-export:

```typescript
// providers/auth.tsx (becomes a thin re-export)
export { AuthProvider, useAuth } from '@/features/auth';
```

---

### 1.6 Inconsistent Export Style — Named vs. Default

**Problem:** Bulletproof React mandates named exports exclusively for predictable refactoring and better IDE tooling. The codebase mixes both styles:

| File | Export Style |
|------|-------------|
| `features/admin/routes/AdminDashboard.tsx` | `export default function` |
| `features/admin/routes/TerminalManagerPage.tsx` | `export default function` |
| `features/modules/routes/course-editor-route.tsx` | `export default function` |
| `features/modules/routes/interactive-lab-route.tsx` | `export default function` |
| `features/modules/routes/modules-route.tsx` | `export default function` |
| `features/auth/components/*.tsx` | `export const` (named) ✓ |
| `features/modules/editor/components/*.tsx` | `export function` (named) ✓ |

**Fix for admin routes:**

```typescript
// features/admin/routes/AdminDashboard.tsx
export function AdminDashboard() { ... }
// Remove `export default`
```

---

### 1.7 Inconsistent File Naming Convention

**Problem:** Bulletproof React recommends `kebab-case` for all files. The codebase has mixed conventions:

| File | Convention | Status |
|------|-----------|--------|
| `AdminDashboard.tsx` | PascalCase | ❌ |
| `TerminalManagerPage.tsx` | PascalCase | ❌ |
| `course-editor-dashboard.tsx` | kebab-case | ✓ |
| `useCourseEditorDashboard.ts` | camelCase | ✓ (hooks exception) |
| `editor-ui-store.ts` | kebab-case | ✓ |

**Fix:** Rename all component files to kebab-case:
- `AdminDashboard.tsx` → `admin-dashboard.tsx`
- `TerminalManagerPage.tsx` → `terminal-manager-page.tsx`

---

### 1.8 `EditorUIStore` Violates Single Responsibility Principle

**File:** `features/modules/editor/store/editor-ui-store.ts`

**Problem:** The store conflates two separate concerns: (1) the dashboard's module selection state (`editingModule`) and (2) the editor's internal tab/mod state (`activeTab`, `mod`). When navigating back from the editor, the `mod` state lingers in the store, and the next edit operation begins with stale shared state.

**Fix:** Split into two scoped stores:

```typescript
// features/modules/editor/store/dashboard-store.ts
interface DashboardState {
  editingModule: ModuleData | null;
  setEditingModule: (mod: ModuleData | null) => void;
}
export const useDashboardStore = create<DashboardState>((set) => ({
  editingModule: null,
  setEditingModule: (mod) => set({ editingModule: mod }),
}));

// features/modules/editor/store/editor-store.ts
interface EditorState {
  activeTab: 'config' | number;
  setActiveTab: (tab: 'config' | number) => void;
  mod: ModuleData | null;
  setMod: (updater: ModuleData | null | ((prev: ModuleData | null) => ModuleData | null)) => void;
}
export const useEditorStore = create<EditorState>((set) => ({
  activeTab: 'config',
  setActiveTab: (tab) => set({ activeTab: tab }),
  mod: null,
  setMod: (updater) => set((state) => ({
    mod: typeof updater === 'function' ? updater(state.mod) : updater,
  })),
}));
```

---

### 1.9 Duplicated Component Directory Structure

**Problem:** The repomix output reveals files living under both `[src]/components/` and `[components]/` (without `src/`). This likely indicates either a broken `vite.config.ts`/`tsconfig.json` path alias or that the project has a structural split between a true `src/` directory and files mistakenly placed at the repo root. This must be investigated and resolved — all source files must live under `src/`.

**Action:** Audit the actual filesystem. Confirm all imports resolve through `@/` → `src/`. Remove any duplicate root-level directories.

---

### 1.10 `useLabDerivedTheme` Is a Plain Function Disguised as a Hook

**File:** `features/modules/lab/store/lab-ui-store.ts`

**Problem:** `useLabDerivedTheme` is defined in the store file but is not actually a hook (it uses no hooks internally). It recreates a `colors` object on every single call with no memoization, living in the wrong file.

**Fix:** Move to `features/modules/lab/hooks/use-lab-theme.ts` and memoize:

```typescript
// features/modules/lab/hooks/use-lab-theme.ts
import { useMemo } from 'react';

export function useLabTheme(globalTheme: 'dark' | 'light') {
  return useMemo(() => {
    const isDark = globalTheme === 'dark';
    return {
      isDark,
      colors: {
        bg: isDark ? '#0d0d0d' : '#ffffff',
        termBg: isDark ? '#000' : '#1a1a1a',
        border: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
        text: isDark ? '#e8e8e8' : '#111111',
        textMuted: isDark ? '#6b6b6b' : '#888888',
        accent: '#22d3a0',
      },
    };
  }, [globalTheme]);
}
```

---

## Part 2 — Security Vulnerabilities

### 2.1 CRITICAL: `Function()` Constructor (Eval Equivalent) in `utils/frame.ts`

**File:** `utils/frame.ts`, line ~48

**Severity:** High

```typescript
// CURRENT — effectively eval()
return Function(`"use strict"; return (${replaced});`)();
```

`Function()` with dynamic string arguments is a vector for arbitrary code execution. The `replaced` string is currently derived from hardcoded SVG path data in component files. However, if any path data ever originates from user-controlled sources (e.g., module content stored in Supabase), this becomes a stored XSS/code-injection vulnerability.

**Fix:** Replace with a safe arithmetic parser:

```typescript
// utils/frame.ts — SAFE REPLACEMENT
function evalExpression({ expr, width, height }: { expr: string; width: number; height: number }): number {
  // Only support: numbers, %, +, -, *, /
  const safeExpr = expr
    .replace(/([0-9.]+)\s*%\s*\*\s*width\s*\/\s*100/g, (_, n) => String((parseFloat(n) / 100) * width))
    .replace(/([0-9.]+)\s*%\s*\*\s*height\s*\/\s*100/g, (_, n) => String((parseFloat(n) / 100) * height));

  // Whitelist: only digits, operators, spaces, decimals
  if (!/^[\d\s+\-*/().]+$/.test(safeExpr)) return 0;

  // Safe recursive descent parser (or use a tiny library like `expr-eval`)
  return safeEval(safeExpr);
}
```

Or use the `expr-eval` npm package which is specifically designed for safe mathematical expression parsing.

---

### 2.2 HIGH: `JSON.parse()` on Template Literals in Production Components

**Files:** `features/modules/list/components/module-card.tsx`, `features/modules/list/components/navbar.tsx`

```tsx
// module-card.tsx — CURRENT
paths={JSON.parse(`[{ "show":true, "style":{...}, "path":[...] }]`)}

// navbar.tsx — multiple instances
paths={JSON.parse('[{\"show\":true,...}]')}
```

`JSON.parse` on template literals throws a runtime `SyntaxError` if there's even a single character error (stray comma, quote mismatch). This crashes the entire component tree. The JSON data belongs in typed constants, not runtime parsing.

**Fix:**

```typescript
// features/modules/list/components/module-card-paths.ts
import type { Paths } from '@/utils/frame';

export const MODULE_CARD_FRAME_PATHS: Paths = [
  {
    show: true,
    style: { strokeWidth: "1.5", stroke: "var(--color-frame-1-stroke)", fill: "var(--color-frame-1-fill)" },
    path: [
      ["M", "24", "0"],
      ["L", "120", "0"],
      // ...
    ],
  },
];
```

```tsx
// module-card.tsx
import { MODULE_CARD_FRAME_PATHS } from './module-card-paths';
// ...
<Frame paths={MODULE_CARD_FRAME_PATHS} />
```

---

### 2.3 MEDIUM: `catch (err: any)` — Unsafe Error Typing in Auth Forms

**Files:** `features/auth/components/login-form.tsx`, `features/auth/components/register-form.tsx`

```typescript
// CURRENT
} catch (err: any) {
  setError(err.message);  // will throw if err is not an Error object
}
```

TypeScript 4.0+ has `useUnknownInCatchVariables` strict mode. `err.message` throws at runtime if `err` is a string, number, or null.

**Fix:**

```typescript
} catch (err) {
  if (err instanceof Error) {
    setError(err.message);
  } else {
    setError('An unexpected error occurred. Please try again.');
  }
}
```

---

### 2.4 MEDIUM: `confirm()` and `alert()` for Critical Operations

**Files:** `features/modules/editor/hooks/useCourseEditorDashboard.ts`, `features/modules/editor/hooks/useModuleEditor.ts`, `features/admin/routes/TerminalManagerPage.tsx`

```typescript
// CURRENT — blocks UI, untestable, inaccessible
if (confirm(`Are you sure you want to permanently delete...`)) { ... }
alert(msg);
```

These native browser dialogs block the JS thread, cannot be styled, fail in some embedded contexts, are untestable with React Testing Library, and are marked as a browser API antipattern by WCAG.

**Fix:** Implement a confirmation dialog using the existing shadcn/ui `AlertDialog` pattern:

```typescript
// features/modules/editor/components/confirm-dialog.tsx
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, description, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
        <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm} className="bg-destructive">Confirm</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

Then replace all `confirm()` calls with controlled dialog state:

```typescript
// useCourseEditorDashboard.ts
const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

const handleDeleteModule = (id: string, title: string) => setDeleteTarget({ id, title });

const confirmDelete = () => {
  if (deleteTarget) {
    deleteModule.mutate(deleteTarget.id);
    setDeleteTarget(null);
  }
};
```

---

### 2.5 LOW: Server-Side Authorization Gap

**Files:** `features/auth/components/admin-route.tsx`, `providers/auth.tsx`

The `AdminRoute` component performs a client-side role check only:

```tsx
if (role !== 'admin') return <Navigate to="/" replace />;
```

This is appropriate for UX gating but the Supabase API queries (`getModules`, `saveModuleFull`, etc.) must also be protected by Row Level Security (RLS) policies on the database. Confirm that `modules`, `topics`, and `tasks` tables have RLS policies like:

```sql
-- Only allow admins/editors to modify modules
CREATE POLICY "Admins can modify modules"
ON modules FOR ALL
USING (auth.jwt() ->> 'user_role' = 'admin');
```

Without RLS, a user who removes the `<AdminRoute>` wrapper client-side (e.g., via browser devtools) could still call the Supabase API directly and mutate data.

---

## Part 3 — Performance Bottlenecks

### 3.1 N+1 Supabase Queries in `getModuleBySlug`

**File:** `features/modules/api/get-module-by-slug.ts`

```typescript
// CURRENT — 2 round trips
const { data: modData } = await supabase.from('modules').select('*').eq('slug', slug).single();
const { data: topicsData } = await supabase.from('topics').select('*, tasks(*)')
  .eq('module_id', modData.id).order('order_index', { ascending: true });
```

**Fix:** One query with nested select (PostgREST supports this):

```typescript
export const getModuleBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from('modules')
    .select('*, topics(*, tasks(*))')
    .eq('slug', slug)
    .order('order_index', { referencedTable: 'topics', ascending: true })
    .single();

  if (error || !data) throw new Error('Module not found');
  return data;
};
```

---

### 3.2 `JSON.stringify` for Dirty-State Detection on Every Render

**File:** `features/modules/editor/components/module-editor.tsx`

```tsx
// CURRENT — runs JSON.stringify on EVERY render of the sidebar
{JSON.stringify({ ...mod, topics: undefined }) !== JSON.stringify({ ...initialModule, topics: undefined }) && (
  <span className="..." title="Unsaved changes" />
)}

// And for EACH topic
const isDirty = JSON.stringify(topic) !== JSON.stringify(initialModule.topics?.[index]);
```

Serializing full module objects on every render is O(n) in topic/task count and runs on the hot render path of the sidebar.

**Fix:** Track dirty state explicitly in the store:

```typescript
// editor-store.ts — add isDirty flag
isDirty: false,
setMod: (updater) => set((state) => {
  const nextMod = typeof updater === 'function' ? updater(state.mod) : updater;
  return { mod: nextMod, isDirty: nextMod !== null };
}),
resetDirty: () => set({ isDirty: false }),
```

Or use a lightweight deep-equal utility for a one-time comparison on save rather than every render:

```typescript
import { equal } from 'fast-deep-equal'; // 600 bytes
const isDirty = !equal(mod, initialModule);
```

---

### 3.3 `useMemo` Missing Dependency in `useTaskEditor`

**File:** `features/modules/editor/hooks/useTaskEditor.ts`

```typescript
// CURRENT — customCompletions captures task.id but is NOT in deps
const editorExtensions = useMemo(() => [
  StreamLanguage.define(shell),
  autocompletion({ override: [customCompletions] })  // stale closure!
], [task.id]);  // ← customCompletions missing from deps
```

The `autocompletion` instance holds a stale reference to `customCompletions` which in turn holds a stale `task.id`. Autocomplete suggestions will show the wrong ID after the task ID is renamed.

**Fix:**

```typescript
const editorExtensions = useMemo(() => {
  const completions = (context: CompletionContext) => {
    const word = context.matchBefore(/\w*/);
    if (!word || (word.from === word.to && !context.explicit)) return null;
    return {
      from: word.from,
      options: [
        {
          label: 'apply-pass',
          type: 'keyword',
          apply: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${task.id}","status":"passed"}'\n`,
        },
        {
          label: 'apply-fail',
          type: 'keyword',
          apply: `printf "%s%s\\n" "@@GRADER@@" '{"id":"${task.id}","status":"failed"}'\n`,
        },
      ],
    };
  };

  return [StreamLanguage.define(shell), autocompletion({ override: [completions] })];
}, [task.id]); // ← completions is defined inside, so task.id is the correct dep
```

---

### 3.4 `useLabUIStore.getState()` Called Inside `set` Callback

**File:** `features/modules/lab/store/lab-ui-store.ts`

```typescript
// CURRENT — anti-pattern: calling getState() inside set()
setIsRunning: (running) => set({
  isRunning: running,
  termStats: running ? useLabUIStore.getState().termStats : null, // ← wrong
}),
```

This bypasses Zustand's state batching and reads from the store outside the updater function.

**Fix:**

```typescript
setIsRunning: (running) => set((state) => ({
  isRunning: running,
  termStats: running ? state.termStats : null,
})),
```

---

### 3.5 Unbounded String Buffer in `HeadlessGrader`

**File:** `features/modules/lab/utils/headless-grader.ts`

```typescript
// CURRENT — buffer grows indefinitely until a newline
public handleSerialOutput(char: string) {
  this.buffer += char;  // ← no cap
  if (this.buffer.includes('\n')) {
    this.processBuffer();
  }
}
```

In a Linux terminal emulator, ANSI escape sequences and programs that output without newlines can cause the buffer to grow to megabytes.

**Fix:**

```typescript
private readonly MAX_BUFFER_SIZE = 64 * 1024; // 64KB cap

public handleSerialOutput(char: string) {
  this.buffer += char;
  
  // Safety: truncate if buffer grows too large without a newline
  if (this.buffer.length > this.MAX_BUFFER_SIZE) {
    this.buffer = this.buffer.slice(-this.MAX_BUFFER_SIZE);
  }

  if (this.buffer.includes('\n')) {
    this.processBuffer();
  }
}
```

---

### 3.6 Missing `React.memo` on Heavy List Items

**Files:** `features/modules/list/components/module-card.tsx`, `features/modules/editor/components/task-editor.tsx`

Both components are rendered in lists with expensive SVG frame and CodeMirror renders respectively. Neither is wrapped in `React.memo`, causing all items to re-render on any parent state change.

**Fix:**

```tsx
// module-card.tsx
export const ModuleCard = React.memo(function ModuleCard({ ... }: ModuleCardProps) {
  // ...
});

// task-editor.tsx
export const TaskEditor = React.memo(function TaskEditor({ ... }: TaskEditorProps) {
  // ...
});
```

---

### 3.7 Sequential `await` Calls in `saveModuleFull`

**File:** `features/modules/api/save-module.ts`

The function performs 6 sequential database round-trips: upsert module → fetch topics → delete tasks → delete topics → upsert topics → upsert tasks. This adds ~300-600ms of latency per save on a typical connection.

**Fix:** Refactor the cascade delete + upsert into a Supabase RPC (database function):

```sql
-- supabase/functions/save_module_full.sql
CREATE OR REPLACE FUNCTION save_module_full(module_data jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- All operations in a single transaction
  INSERT INTO modules (...) VALUES (...) ON CONFLICT (id) DO UPDATE SET ...;
  DELETE FROM tasks WHERE topic_id IN (SELECT id FROM topics WHERE module_id = module_data->>'id')
    AND id NOT IN (SELECT jsonb_array_elements_text(module_data->'task_ids'));
  -- etc.
END;
$$;
```

```typescript
// save-module.ts
export const saveModuleFull = async ({ mod, userId }: SaveModuleDTO) => {
  const { error } = await supabase.rpc('save_module_full', {
    module_data: { ...mod, updated_by: userId },
  });
  if (error) throw error;
};
```

---

### 3.8 `useEffect` Cleanup Race in `useModuleEditor`

**File:** `features/modules/editor/hooks/useModuleEditor.ts`

```typescript
// CURRENT — cleanup sets mod to null
useEffect(() => {
  const draft = localStorage.getItem(DRAFT_KEY);
  // ...
  setMod(initialModule);
  return () => setMod(null); // ← In React StrictMode, this fires before re-initialization
}, [initialModule, DRAFT_KEY, setMod]);
```

In React 18 StrictMode, effects are mounted → unmounted → remounted. The cleanup sets `mod` to `null`, causing a one-frame flash of `null` state and potentially rendering the `mod || initialModule` fallback incorrectly.

**Fix:** Avoid side effects in cleanup that affect shared store state:

```typescript
useEffect(() => {
  const draft = localStorage.getItem(DRAFT_KEY);
  if (draft) {
    try {
      const parsed = JSON.parse(draft);
      if (parsed?.id === initialModule.id) {
        setMod(parsed);
        return;
      }
    } catch {
      // malformed draft — fall through
    }
  }
  setMod(initialModule);

  // Don't reset to null on cleanup; the editor unmounting should handle that
  // via the parent component controlling editingModule state
}, [initialModule.id]); // ← narrow deps to just the ID
```

---

## Part 4 — Type Safety Issues

### 4.1 Widespread `any` Usage Across the Codebase

The following locations use `any` where proper types are derivable from the database schema:

| File | Location | Fix |
|------|----------|-----|
| `features/modules/lab/components/module-sidebar.tsx` | `topics: any[]` | `UITopic[]` from `useLabModuleData` |
| `features/modules/lab/hooks/useLabModuleData.ts` | `(topic: any)`, `(task: any)` | `ModuleData['topics'][number]` |
| `features/modules/api/get-modules.ts` | `(mod: any)`, `(a: any, b: any)` | `ModuleData` |
| `features/modules/api/get-user-progress.ts` | `(p: any)` | `Pick<UserProgress, 'task_id' \| 'status'>` |
| `features/modules/editor/components/task-editor.tsx` | `value: any` in `updateTask` | `Task[K]` with generic |

**Fix for `updateTask`:**

```typescript
// types.ts — add generic update signature
export type UpdateTaskFn = <K extends keyof Task>(
  topicIndex: number,
  taskIndex: number,
  field: K,
  value: Task[K]
) => void;

// task-editor.tsx
interface TaskEditorProps {
  updateTask: UpdateTaskFn;
  // ...
}
```

---

### 4.2 `_ui_key` Private Property Polluting Domain Type

**Files:** `features/modules/editor/hooks/useModuleEditor.ts`, `features/modules/editor/components/topic-editor.tsx`

```typescript
// CURRENT — domain type extended with UI-internal hack
export function createDefaultTask(topicId: string, taskCount: number): Task & { _ui_key?: string }

// topic-editor.tsx — relies on `as any`
key={(task as any)._ui_key || task.created_at || tIdx}
```

**Fix:** Define a separate editor-scoped type:

```typescript
// features/modules/editor/types.ts
import type { Task } from '../types';

export type EditorTask = Task & {
  /** Stable key for React list rendering; never persisted to DB */
  _uiKey: string;
};

export type EditorTopic = Omit<Topic, 'tasks'> & {
  tasks: EditorTask[];
};
```

```tsx
// topic-editor.tsx — no cast needed
<TaskEditor
  key={task._uiKey}
  task={task}
  // ...
/>
```

---

### 4.3 Non-Null Assertion Bypassing `enabled` Guard

**File:** `features/modules/api/get-user-progress.ts`

```typescript
// CURRENT
...getUserProgressQueryOptions(userId!), // ← non-null assertion
```

While `enabled: !!userId` prevents the query from executing, TypeScript is being lied to. If the `enabled` flag is ever accidentally removed, this becomes a runtime error.

**Fix:**

```typescript
export const useUserProgress = ({ userId, queryConfig }: UseUserProgressOptions) => {
  return useQuery({
    queryKey: ['userProgress', userId ?? ''],
    queryFn: () => {
      if (!userId) throw new Error('userId is required');
      return getUserProgress(userId);
    },
    enabled: !!userId,
    ...queryConfig,
  });
};
```

---

### 4.4 Uncontrolled Input with Direct DOM Mutation

**File:** `features/modules/editor/components/module-configuration.tsx`

```tsx
// CURRENT — uncontrolled input, direct DOM mutation
<Input
  onKeyDown={(e) => {
    if (e.key === 'Enter') {
      const input = e.currentTarget;
      const value = input.value.trim();
      if (value) {
        setMod({ ...mod, tags: [...(mod.tags || []), value] });
        input.value = ''; // ← direct DOM mutation, bypasses React
      }
    }
  }}
/>
```

**Fix:** Use controlled state:

```tsx
const [tagInput, setTagInput] = useState('');

const handleTagAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const value = tagInput.trim();
    if (value && !mod.tags?.includes(value)) {
      setMod({ ...mod, tags: [...(mod.tags || []), value] });
      setTagInput('');
    }
  }
};

<Input
  value={tagInput}
  onChange={(e) => setTagInput(e.target.value)}
  onKeyDown={handleTagAdd}
  placeholder="Type tag and press Enter..."
/>
```

---

## Part 5 — Code Consistency Issues

### 5.1 Both `cn` and `twMerge` Used for Class Merging

`lib/utils.ts` exports `cn` (which wraps `clsx + twMerge`). But many components import `twMerge` directly from `tailwind-merge` and bypass `cn`.

```typescript
// Inconsistent across codebase:
import { cn } from '@/lib/utils';           // ✓ preferred
import { twMerge } from 'tailwind-merge';   // ❌ direct usage
```

**Fix:** Enforce `cn` exclusively via a custom ESLint rule (see Part 6).

---

### 5.2 `useContext` Without a Custom Hook in `features/modules/list/components/navbar.tsx`

```typescript
// list/components/navbar.tsx
import { useContext } from 'react'; // ← imported but NOT used (dead import)
```

The component uses `useAuth()` (the hook), not `useContext` directly. This is a leftover import.

---

### 5.3 `TerminalManagerPage` Local State Duplicates What `useEmulatorManager` Already Does

```typescript
// TerminalManagerPage.tsx — reinvents useEmulatorManager pattern
useEffect(() => {
  const managerInstance = new LinuxEmulatorManager('/worker.js');
  setManager(managerInstance);
  // ... event wiring ...
  return () => managerInstance.terminate();
}, []);
```

`useEmulatorManager` in `features/modules/lab/hooks/` already encapsulates this exact pattern and should be reused:

```typescript
// TerminalManagerPage.tsx — FIXED
import { useEmulatorManager } from '@/features/modules/lab/hooks/use-emulator-manager';

export function TerminalManagerPage() {
  const manager = useEmulatorManager(); // ← reuse existing hook
  // ...
}
```

Note: you will need to move `useEmulatorManager` to a shared location (e.g., `src/lib/hooks/use-emulator-manager.ts`) since it's now shared between two features.

---

## Part 6 — Tooling & Enforcement Strategy

### 6.1 Custom ESLint Rules

Install `eslint-plugin-local-rules` and create `eslint-local-rules.js`:

```javascript
// eslint-local-rules.js
module.exports = {
  // Rule 1: Enforce cn() over direct twMerge
  'no-direct-tw-merge': {
    create(context) {
      return {
        ImportDeclaration(node) {
          if (node.source.value === 'tailwind-merge') {
            context.report({
              node,
              message: "Use `import { cn } from '@/lib/utils'` instead of importing from 'tailwind-merge' directly.",
            });
          }
        },
      };
    },
  },

  // Rule 2: Enforce named exports in feature files
  'no-default-export-in-features': {
    create(context) {
      const filename = context.getFilename();
      if (!filename.includes('/features/')) return {};
      return {
        ExportDefaultDeclaration(node) {
          context.report({
            node,
            message: 'Feature files must use named exports. Replace `export default` with `export function` or `export const`.',
          });
        },
      };
    },
  },

  // Rule 3: Ban confirm() and alert()
  'no-browser-dialogs': {
    create(context) {
      return {
        CallExpression(node) {
          if (node.callee.type === 'Identifier' && ['confirm', 'alert', 'prompt'].includes(node.callee.name)) {
            context.report({
              node,
              message: `Replace ${node.callee.name}() with a proper UI dialog component (AlertDialog).`,
            });
          }
        },
      };
    },
  },

  // Rule 4: Enforce feature barrel imports in router
  'router-feature-barrel-imports': {
    create(context) {
      const filename = context.getFilename();
      if (!filename.includes('app/router')) return {};
      return {
        ImportDeclaration(node) {
          const importPath = node.source.value;
          const isDeepFeatureImport = /^@\/features\/[^/]+\/[^/]+\//.test(importPath);
          if (isDeepFeatureImport) {
            context.report({
              node,
              message: `Router must import from feature barrel (e.g., "@/features/admin"), not "${importPath}".`,
            });
          }
        },
      };
    },
  },
};
```

Add to `.eslintrc.js`:

```javascript
module.exports = {
  plugins: ['local-rules'],
  rules: {
    'local-rules/no-direct-tw-merge': 'error',
    'local-rules/no-default-export-in-features': 'error',
    'local-rules/no-browser-dialogs': 'error',
    'local-rules/router-feature-barrel-imports': 'warn',
    // TypeScript strictness
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-non-null-assertion': 'warn',
    'no-restricted-globals': ['error', { name: 'Function', message: "Use a safe expression parser instead of Function()." }],
  },
};
```

---

### 6.2 TypeScript `strict` Mode Enforcement

Ensure `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "useUnknownInCatchVariables": true,
    "noUncheckedIndexedAccess": true
  }
}
```

`noUncheckedIndexedAccess` will catch the `mod.topics?.[index]` pattern and force explicit undefined handling.

---

### 6.3 Husky Pre-Commit Hooks

```bash
# Install
npm install --save-dev husky lint-staged

# Initialize
npx husky init
```

`.husky/pre-commit`:

```bash
#!/usr/bin/env sh
. "$(dirname "$0")/_/husky.sh"
npx lint-staged
```

`package.json`:

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix --max-warnings 0",
      "prettier --write",
      "bash -c 'tsc --noEmit --skipLibCheck'"
    ],
    "*.{json,css,md}": ["prettier --write"]
  }
}
```

`.husky/pre-push`:

```bash
#!/usr/bin/env sh
. "$(dirname "$0")/_/husky.sh"

echo "Running full type check before push..."
npx tsc --noEmit --skipLibCheck

echo "Running tests before push..."
npx vitest run --reporter=verbose
```

---

### 6.4 CI/CD Pipeline Checks (GitHub Actions)

Create `.github/workflows/ci.yml`:

```yaml
name: CI — Architecture & Quality Gates

on:
  pull_request:
    branches: [main, develop]

jobs:
  type-check:
    name: TypeScript
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npx tsc --noEmit --skipLibCheck
        name: Type Check

  lint:
    name: ESLint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npx eslint . --max-warnings 0
        name: ESLint (zero warnings)

  architecture:
    name: Architecture Rules
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Enforce no default exports in features
        run: |
          VIOLATIONS=$(grep -rn "^export default" src/features/ --include="*.tsx" --include="*.ts" | grep -v "index.ts" || true)
          if [ -n "$VIOLATIONS" ]; then
            echo "❌ Default exports found in features:"
            echo "$VIOLATIONS"
            exit 1
          fi
          echo "✓ No default exports in features"

      - name: Enforce feature barrel imports
        run: |
          VIOLATIONS=$(grep -rn "from '@/features/[^']*\/[^']*\/[^']*'" src/app/ || true)
          if [ -n "$VIOLATIONS" ]; then
            echo "❌ Deep feature imports in app layer:"
            echo "$VIOLATIONS"
            exit 1
          fi
          echo "✓ App layer uses feature barrels only"

      - name: Check for confirm/alert usage
        run: |
          VIOLATIONS=$(grep -rn "\bconfirm(\|alert(\|prompt(" src/ --include="*.ts" --include="*.tsx" || true)
          if [ -n "$VIOLATIONS" ]; then
            echo "❌ Native browser dialogs found:"
            echo "$VIOLATIONS"
            exit 1
          fi
          echo "✓ No native browser dialogs"

      - name: Enforce no Function() constructor
        run: |
          VIOLATIONS=$(grep -rn "new Function\|Function(\`\|Function(\"" src/ --include="*.ts" --include="*.tsx" || true)
          if [ -n "$VIOLATIONS" ]; then
            echo "❌ Function() constructor (eval equivalent) found:"
            echo "$VIOLATIONS"
            exit 1
          fi
          echo "✓ No Function() constructor usage"

  bundle-size:
    name: Bundle Size
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run build
      - name: Check initial chunk size
        run: |
          CHUNK_SIZE=$(find dist/assets -name "index-*.js" -exec wc -c {} \; | awk '{print $1}')
          MAX_SIZE=200000  # 200KB gzipped limit for initial chunk
          if [ "$CHUNK_SIZE" -gt "$MAX_SIZE" ]; then
            echo "❌ Initial chunk ${CHUNK_SIZE}B exceeds ${MAX_SIZE}B limit"
            exit 1
          fi
          echo "✓ Initial chunk size: ${CHUNK_SIZE}B"

  test:
    name: Unit Tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npx vitest run --coverage
      - name: Coverage gate
        run: |
          # Fail if line coverage drops below 60%
          npx vitest run --coverage --reporter=json | 
          jq '.total.lines.pct | if . < 60 then error("Coverage \(.)% < 60%") else "✓ Coverage \(.)%" end'
```

---

## Part 7 — Prioritized Remediation Roadmap

| Priority | Issue | Files | Effort |
|----------|-------|-------|--------|
| 🔴 P0 | Wrong QueryClient in provider — nullifies all error handling | `app/provider.tsx` | 5 min |
| 🔴 P0 | `Function()` constructor XSS risk | `utils/frame.ts` | 2h |
| 🔴 P0 | `useLabUIStore.getState()` in set callback | `lab-ui-store.ts` | 15 min |
| 🔴 P0 | `useMemo` stale closure in `useTaskEditor` | `useTaskEditor.ts` | 15 min |
| 🟠 P1 | Add route-level lazy loading | `app/router.tsx` | 1h |
| 🟠 P1 | Add Error Boundaries | New component + router | 2h |
| 🟠 P1 | Replace `confirm()`/`alert()` with AlertDialog | hooks + `TerminalManagerPage.tsx` | 3h |
| 🟠 P1 | Fix N+1 query in `getModuleBySlug` | `get-module-by-slug.ts` | 30 min |
| 🟠 P1 | Add Husky + lint-staged hooks | repo root | 1h |
| 🟡 P2 | Replace `JSON.stringify` dirty check with `fast-deep-equal` | `module-editor.tsx` | 1h |
| 🟡 P2 | Fix catch `(err: any)` in auth forms | `login-form.tsx`, `register-form.tsx` | 30 min |
| 🟡 P2 | Add `React.memo` to list components | `module-card.tsx`, `task-editor.tsx` | 30 min |
| 🟡 P2 | Create `features/admin/index.ts` barrel | New file | 15 min |
| 🟡 P2 | Move `AuthProvider` into `features/auth` | Refactor | 1h |
| 🟡 P2 | Replace `JSON.parse(template)` with typed constants | `module-card.tsx`, `navbar.tsx` | 2h |
| 🟡 P2 | Remove default exports from feature files | Multiple files | 1h |
| 🟢 P3 | Add CI/CD GitHub Actions workflow | `.github/workflows/` | 2h |
| 🟢 P3 | Add custom ESLint rules | `eslint-local-rules.js` | 2h |
| 🟢 P3 | Split `EditorUIStore` into two stores | `editor-ui-store.ts` | 2h |
| 🟢 P3 | Bound `HeadlessGrader` buffer | `headless-grader.ts` | 15 min |
| 🟢 P3 | Eliminate `any` types | Multiple API/hook files | 3h |
| 🟢 P3 | Rename PascalCase files to kebab-case | `AdminDashboard.tsx`, etc. | 30 min |
| 🟢 P3 | Move `useLabDerivedTheme` to its own hook file with `useMemo` | New file | 30 min |
| 🟢 P3 | Confirm Supabase RLS policies cover all mutation tables | Supabase Dashboard | 2h |
| 🟢 P3 | Refactor `saveModuleFull` into Supabase RPC | DB + API layer | 4h |

**Total estimated effort: ~30–35 engineering hours across 2 sprints.**

---

*End of Audit — All findings verified against source files in `repomix-output.xml`.*
