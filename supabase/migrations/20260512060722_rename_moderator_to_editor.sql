-- =============================================================================
-- Migration: Rename user_role 'moderator' → 'editor'
-- =============================================================================
-- WHAT: Renames the enum value in-place.
--       All columns using this type (profiles.role) update automatically —
--       no data migration needed, no column alterations required.
-- =============================================================================

ALTER TYPE public.user_role RENAME VALUE 'moderator' TO 'editor';