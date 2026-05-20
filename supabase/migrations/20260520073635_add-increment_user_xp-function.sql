CREATE OR REPLACE FUNCTION "public"."increment_user_xp"("p_user_id" "uuid", "p_task_id" "text") RETURNS boolean
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_already_awarded BOOLEAN;
  v_xp_amount INTEGER;
BEGIN
  -- Fetch the xp amount directly from the tasks table
  SELECT xp INTO v_xp_amount
  FROM public.tasks
  WHERE id = p_task_id;

  -- If the task doesn't exist, exit early
  IF v_xp_amount IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Check if this user has already been awarded XP for this task
  SELECT EXISTS(
    SELECT 1 FROM public.user_task_xp_awards
    WHERE user_id = p_user_id AND task_id = p_task_id
  ) INTO v_already_awarded;

  -- If already awarded, return false and skip the update
  IF v_already_awarded THEN
    RETURN FALSE;
  END IF;

  -- Award the XP to the user's profile
  UPDATE public.profiles
  SET total_xp = total_xp + v_xp_amount
  WHERE id = p_user_id;

  -- Record the award
  INSERT INTO public.user_task_xp_awards (user_id, task_id, xp_amount)
  VALUES (p_user_id, p_task_id, v_xp_amount)
  ON CONFLICT (user_id, task_id) DO NOTHING;

  RETURN TRUE;
END;
$$;

ALTER FUNCTION "public"."increment_user_xp"("p_user_id" "uuid", "p_task_id" "text") OWNER TO "postgres";

-- NOTE ON UPSERT LOGIC:
-- The ON CONFLICT (user_id, task_id) DO NOTHING clause is included as a
-- safeguard against race conditions. Even with the prior EXISTS check,
-- this ensures rapid, concurrent requests (e.g., double-clicking a claim button)
-- will fail silently instead of throwing a fatal unique constraint violation.