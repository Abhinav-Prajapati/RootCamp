-- Up Migration: Update check_and_update_module_completion to use new increment function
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
    -- UPDATED: Calling the renamed function
    PERFORM public.increment_modules_completed(p_user_id);
  END IF;
END;
$$;