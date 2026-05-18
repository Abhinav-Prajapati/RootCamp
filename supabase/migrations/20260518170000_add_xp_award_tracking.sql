-- Create table to track XP awards to prevent duplicate rewarding
CREATE TABLE IF NOT EXISTS public.user_task_xp_awards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
    task_id TEXT NOT NULL,
    xp_amount INTEGER NOT NULL,
    awarded_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT NOW (),
        UNIQUE (user_id, task_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_task_xp_awards_user_task ON public.user_task_xp_awards (user_id, task_id);

-- Update increment_user_xp to be idempotent - only award XP once per task
CREATE OR REPLACE FUNCTION public.increment_user_xp(p_user_id UUID, p_task_id TEXT, p_xp_amount INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_already_awarded BOOLEAN;
BEGIN
  -- Check if this user has already been awarded XP for this task
  SELECT EXISTS(
    SELECT 1 FROM public.user_task_xp_awards
    WHERE user_id = p_user_id AND task_id = p_task_id
  ) INTO v_already_awarded;

  -- If already awarded, return false and skip the update
  IF v_already_awarded THEN
    RETURN FALSE;
  END IF;

  -- Award the XP
  UPDATE public.profiles
  SET total_xp = total_xp + p_xp_amount
  WHERE id = p_user_id;

  -- Record the award
  INSERT INTO public.user_task_xp_awards (user_id, task_id, xp_amount)
  VALUES (p_user_id, p_task_id, p_xp_amount)
  ON CONFLICT (user_id, task_id) DO NOTHING;

  RETURN TRUE;
END;
$$;

-- Drop and recreate check_and_update_module_completion with BOOLEAN return type
DROP FUNCTION IF EXISTS public.check_and_update_module_completion (UUID, TEXT);

CREATE FUNCTION public.check_and_update_module_completion(p_user_id UUID, p_module_id TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_tasks INTEGER;
  v_passed_tasks INTEGER;
BEGIN
  -- Count total tasks in the module
  SELECT COUNT(*) INTO v_total_tasks
  FROM public.tasks t
  JOIN public.topics tp ON t.topic_id = tp.id
  WHERE tp.module_id = p_module_id;
  
  -- Count passed tasks for this user in the module
  SELECT COUNT(*) INTO v_passed_tasks
  FROM public.tasks t
  JOIN public.topics tp ON t.topic_id = tp.id
  JOIN public.user_progress up ON t.id = up.task_id
  WHERE tp.module_id = p_module_id 
    AND up.user_id = p_user_id 
    AND up.status = 'passed';
  
  -- If not all tasks are passed, return false (module not completed)
  IF v_total_tasks = 0 OR v_total_tasks != v_passed_tasks THEN
    RETURN FALSE;
  END IF;

  -- Increment modules completed (will only happen when all tasks are passed)
  PERFORM public.increment_modules_completed(p_user_id);
  
  RETURN TRUE;
END;
$$;