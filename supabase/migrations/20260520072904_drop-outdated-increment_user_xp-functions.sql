-- Drop the function that takes (uuid, integer)
DROP FUNCTION IF EXISTS "public"."increment_user_xp" (uuid, integer);

-- Drop the function that takes (uuid, text, integer)
DROP FUNCTION IF EXISTS "public"."increment_user_xp" (uuid, text, integer);