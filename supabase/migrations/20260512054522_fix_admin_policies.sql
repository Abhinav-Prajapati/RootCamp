-- =============================================================================
-- Migration: Fix Existing Admin Policies
-- =============================================================================
-- WHAT: Two problems with the original admin policies:
--   1. Missing WITH CHECK — INSERT intent was implicit, not explicit
--   2. Missing tables — admins had no access to profiles or user_progress
--
-- Drops and recreates the three content-table policies with correct clauses.
-- Adds the two missing admin policies for profiles and user_progress.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Fix 1: Re-create content table policies with explicit WITH CHECK
-- -----------------------------------------------------------------------------

DROP POLICY IF EXISTS "Admins have full access to modules" ON public.modules;

CREATE POLICY "Admins have full access to modules"
  ON public.modules
  TO authenticated
  USING      (public.get_my_role() = 'admin'::public.user_role)
  WITH CHECK (public.get_my_role() = 'admin'::public.user_role);

DROP POLICY IF EXISTS "Admins have full access to topics" ON public.topics;

CREATE POLICY "Admins have full access to topics"
  ON public.topics
  TO authenticated
  USING      (public.get_my_role() = 'admin'::public.user_role)
  WITH CHECK (public.get_my_role() = 'admin'::public.user_role);

DROP POLICY IF EXISTS "Admins have full access to tasks" ON public.tasks;

CREATE POLICY "Admins have full access to tasks"
  ON public.tasks
  TO authenticated
  USING      (public.get_my_role() = 'admin'::public.user_role)
  WITH CHECK (public.get_my_role() = 'admin'::public.user_role);

-- -----------------------------------------------------------------------------
-- Fix 2: Add missing admin policies on profiles and user_progress
-- -----------------------------------------------------------------------------

-- Admins can see all user profiles (user management)
CREATE POLICY "Admins can read all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (public.get_my_role() = 'admin'::public.user_role);

-- Admins can change any user's role
CREATE POLICY "Admins can update any profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING      (public.get_my_role() = 'admin'::public.user_role)
  WITH CHECK (public.get_my_role() = 'admin'::public.user_role);

-- Admins can read all progress (support + analytics)
CREATE POLICY "Admins can read all user progress"
  ON public.user_progress
  FOR SELECT
  TO authenticated
  USING (public.get_my_role() = 'admin'::public.user_role);