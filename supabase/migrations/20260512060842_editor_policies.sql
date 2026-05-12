-- =============================================================================
-- Migration: Editor Policies — Course Creation & Management
-- =============================================================================
-- WHAT: Drops the old read-only moderator policies (now stale after rename)
--       and replaces them with full CRUD editor policies on content tables.
--
-- EDITOR CAN:
--   modules  → INSERT, SELECT, UPDATE, DELETE (full course management)
--   topics   → INSERT, SELECT, UPDATE, DELETE (full topic management)
--   tasks    → INSERT, SELECT, UPDATE, DELETE (full task management)
--
-- EDITOR CANNOT:
--   profiles      → no access (user management stays admin-only)
--   user_progress → no access (learner data stays admin-only)
-- =============================================================================

-- Drop the old read-only moderator policies from migration 000003
DROP POLICY IF EXISTS "Moderators can read all modules" ON public.modules;

DROP POLICY IF EXISTS "Moderators can read all topics" ON public.topics;

DROP POLICY IF EXISTS "Moderators can read all tasks" ON public.tasks;

-- -----------------------------------------------------------------------------
-- Editor: modules
-- -----------------------------------------------------------------------------
CREATE POLICY "Editors have full access to modules"
  ON public.modules
  TO authenticated
  USING      (public.get_my_role() = 'editor'::public.user_role)
  WITH CHECK (public.get_my_role() = 'editor'::public.user_role);

-- -----------------------------------------------------------------------------
-- Editor: topics
-- -----------------------------------------------------------------------------
CREATE POLICY "Editors have full access to topics"
  ON public.topics
  TO authenticated
  USING      (public.get_my_role() = 'editor'::public.user_role)
  WITH CHECK (public.get_my_role() = 'editor'::public.user_role);

-- -----------------------------------------------------------------------------
-- Editor: tasks
-- -----------------------------------------------------------------------------
CREATE POLICY "Editors have full access to tasks"
  ON public.tasks
  TO authenticated
  USING      (public.get_my_role() = 'editor'::public.user_role)
  WITH CHECK (public.get_my_role() = 'editor'::public.user_role);