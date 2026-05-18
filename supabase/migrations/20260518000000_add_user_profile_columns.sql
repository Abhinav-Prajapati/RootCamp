-- Add new columns to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS name TEXT;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS total_xp INTEGER DEFAULT 0;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS modules_completed INTEGER DEFAULT 0;

-- Create function to increment user XP
CREATE OR REPLACE FUNCTION public.increment_user_xp(p_user_id UUID, p_xp_amount INTEGER)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET 
    total_xp = total_xp + p_xp_amount,
    updated_at = NOW()
  WHERE id = p_user_id;
END;
$$;

-- Create function to increment modules completed
CREATE OR REPLACE FUNCTION public.increment_user_modules_completed(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET 
    modules_completed = modules_completed + 1,
    updated_at = NOW()
  WHERE id = p_user_id;
END;
$$;

-- Create function to check and update module completion
CREATE OR REPLACE FUNCTION public.check_and_update_module_completion(p_user_id UUID, p_module_id TEXT)
RETURNS void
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
  
  -- If all tasks are passed, increment modules completed
  IF v_total_tasks > 0 AND v_total_tasks = v_passed_tasks THEN
    PERFORM public.increment_user_modules_completed(p_user_id);
  END IF;
END;
$$;