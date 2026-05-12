-- =============================================================================
-- Migration: JWT Custom Access Token Hook
-- =============================================================================
-- WHAT: Creates the hook that bakes user role into every JWT at login/refresh.
--       Then rewires get_my_role() to read from JWT instead of hitting the DB.
--
-- AFTER RUNNING:
--   → Supabase Dashboard > Authentication > Hooks
--   → Set "Custom Access Token Hook" to: public.custom_access_token_hook
--   → Existing sessions won't update until token expires or user signs out.
-- =============================================================================

-- Step 1: Create the hook
-- Supabase calls this at every token mint and refresh.
-- Reads role from profiles once and injects it into app_metadata.
--
-- JWT app_metadata before: { "provider": "email", "providers": ["email"] }
-- JWT app_metadata after:  { "provider": "email", "providers": ["email"], "user_role": "admin" }

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claims        jsonb;
  user_role_val text;
BEGIN
  SELECT role::text
  INTO   user_role_val
  FROM   public.profiles
  WHERE  id = (event ->> 'userId')::uuid;

  -- Fallback: if profile row is missing for any reason, default to 'user'
  user_role_val := COALESCE(user_role_val, 'user');

  claims := event -> 'claims';
  claims := jsonb_set(claims, '{app_metadata,user_role}', to_jsonb(user_role_val));
  event  := jsonb_set(event, '{claims}', claims);

  RETURN event;
END;
$$;

-- Only supabase_auth_admin can invoke this — nobody else
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;

REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook
FROM authenticated, anon, public;

-- Step 2: Rewire get_my_role() to read from JWT — zero DB hits
-- All existing RLS policies already call this function.
-- Replacing the body here means every policy switches automatically.

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'user_role')::public.user_role
$$;

-- anon users have no JWT — no reason to expose this to them
REVOKE EXECUTE ON FUNCTION public.get_my_role () FROM anon;