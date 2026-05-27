-- Unify topic completion logic

-- 1. Create the new complete_topic function
CREATE OR REPLACE FUNCTION public.complete_topic(p_user_id UUID, p_topic_id TEXT)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_already_awarded BOOLEAN;
  v_xp_amount INTEGER;
  v_unpassed_tasks INTEGER;
  v_module_id TEXT;
BEGIN
  -- Verify all tasks for this topic are passed
  SELECT COUNT(*) INTO v_unpassed_tasks
  FROM public.tasks t
  WHERE t.topic_id = p_topic_id 
    AND t.id NOT IN (
      SELECT task_id FROM public.user_progress WHERE user_id = p_user_id AND status = 'passed'
    );

  IF v_unpassed_tasks > 0 THEN
    RETURN FALSE; -- Cannot complete the topic yet
  END IF;

  -- Fetch the xp amount and module_id
  SELECT xp_reward, module_id INTO v_xp_amount, v_module_id
  FROM public.topics
  WHERE id = p_topic_id;

  IF v_module_id IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Mark as completed in topic_progress
  INSERT INTO public.topic_progress (user_id, topic_id, status)
  VALUES (p_user_id, p_topic_id, 'completed')
  ON CONFLICT (user_id, topic_id) DO NOTHING;

  -- Check if XP already awarded
  -- XP amount can be null or 0, in which case we still mark topic completed but award 0 XP
  IF v_xp_amount IS NOT NULL AND v_xp_amount > 0 THEN
    SELECT EXISTS(
      SELECT 1 FROM public.user_topic_xp_awards
      WHERE user_id = p_user_id AND topic_id = p_topic_id
    ) INTO v_already_awarded;

    IF NOT v_already_awarded THEN
      -- Award XP
      UPDATE public.profiles
      SET total_xp = total_xp + v_xp_amount
      WHERE id = p_user_id;

      -- Record award
      INSERT INTO public.user_topic_xp_awards (user_id, topic_id, xp_amount)
      VALUES (p_user_id, p_topic_id, v_xp_amount)
      ON CONFLICT (user_id, topic_id) DO NOTHING;
    END IF;
  END IF;

  -- Trigger checking for module completion
  PERFORM public.check_and_update_module_completion(p_user_id, v_module_id);

  RETURN TRUE;
END;
$$;


-- 2. Drop old check_and_update_module_completion to explicitly recreate it
DROP FUNCTION IF EXISTS public.check_and_update_module_completion(UUID, TEXT);

-- 3. Simplify check_and_update_module_completion
CREATE OR REPLACE FUNCTION public.check_and_update_module_completion(p_user_id UUID, p_module_id TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_topics INTEGER;
  v_completed_topics INTEGER;
BEGIN
  -- Count total topics in the module
  SELECT COUNT(*) INTO v_total_topics
  FROM public.topics
  WHERE module_id = p_module_id;
  
  -- Count completed topics for this user in the module
  SELECT COUNT(*) INTO v_completed_topics
  FROM public.topic_progress tpr
  JOIN public.topics tp ON tpr.topic_id = tp.id
  WHERE tp.module_id = p_module_id
    AND tpr.user_id = p_user_id
    AND tpr.status = 'completed';

  -- If all topics are completed, increment modules completed
  IF v_total_topics > 0 AND v_total_topics = v_completed_topics THEN
    PERFORM public.increment_modules_completed(p_user_id);
  END IF;
END;
$$;