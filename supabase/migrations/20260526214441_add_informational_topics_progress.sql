-- 1. Add xp_reward to topics
ALTER TABLE public.topics ADD COLUMN xp_reward INTEGER DEFAULT 10;

-- 2. Create topic_progress table
CREATE TABLE public.topic_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id TEXT REFERENCES public.topics(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);

-- Enable RLS for topic_progress
ALTER TABLE public.topic_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own topic progress"
ON public.topic_progress FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own topic progress"
ON public.topic_progress FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own topic progress"
ON public.topic_progress FOR UPDATE
USING (auth.uid() = user_id);

-- 3. Create user_topic_xp_awards table
CREATE TABLE public.user_topic_xp_awards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id TEXT REFERENCES public.topics(id) ON DELETE CASCADE NOT NULL,
  xp_amount INTEGER NOT NULL,
  awarded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);

-- Enable RLS for topic xp awards
ALTER TABLE public.user_topic_xp_awards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own topic xp awards"
ON public.user_topic_xp_awards FOR SELECT
USING (auth.uid() = user_id);

-- 4. Create function to increment topic XP and progress
CREATE OR REPLACE FUNCTION public.complete_informational_topic(p_user_id UUID, p_topic_id TEXT)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_already_awarded BOOLEAN;
  v_xp_amount INTEGER;
  v_task_count INTEGER;
  v_module_id TEXT;
BEGIN
  -- Verify this topic has no tasks (is informational)
  SELECT COUNT(*) INTO v_task_count
  FROM public.tasks
  WHERE topic_id = p_topic_id;

  IF v_task_count > 0 THEN
    RETURN FALSE; -- Cannot use this function for tasks with topics
  END IF;

  -- Fetch the xp amount and module_id
  SELECT xp_reward, module_id INTO v_xp_amount, v_module_id
  FROM public.topics
  WHERE id = p_topic_id;

  IF v_xp_amount IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Mark as completed in topic_progress
  INSERT INTO public.topic_progress (user_id, topic_id, status)
  VALUES (p_user_id, p_topic_id, 'completed')
  ON CONFLICT (user_id, topic_id) DO NOTHING;

  -- Check if XP already awarded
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

  -- Trigger checking for module completion
  PERFORM public.check_and_update_module_completion(p_user_id, v_module_id);

  RETURN TRUE;
END;
$$;

-- 5. Update Module Completion check to include topic_progress for informational topics
DROP FUNCTION IF EXISTS public.check_and_update_module_completion(UUID, TEXT);
CREATE OR REPLACE FUNCTION public.check_and_update_module_completion(p_user_id UUID, p_module_id TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_tasks INTEGER;
  v_passed_tasks INTEGER;
  v_total_info_topics INTEGER;
  v_passed_info_topics INTEGER;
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

  -- Count total informational topics in the module
  SELECT COUNT(tp.id) INTO v_total_info_topics
  FROM public.topics tp
  LEFT JOIN public.tasks t ON tp.id = t.topic_id
  WHERE tp.module_id = p_module_id 
  GROUP BY tp.id
  HAVING COUNT(t.id) = 0;
  
  IF v_total_info_topics IS NULL THEN
     v_total_info_topics := 0;
  END IF;
  
  -- Re-query to accurately get sum of all info topics
  SELECT COUNT(*) INTO v_total_info_topics FROM (
      SELECT tp.id
      FROM public.topics tp
      LEFT JOIN public.tasks t ON tp.id = t.topic_id
      WHERE tp.module_id = p_module_id
      GROUP BY tp.id
      HAVING COUNT(t.id) = 0
  ) as info_topics;

  -- Count passed informational topics for this user in the module
  SELECT COUNT(*) INTO v_passed_info_topics FROM (
      SELECT tp.id
      FROM public.topics tp
      LEFT JOIN public.tasks t ON tp.id = t.topic_id
      JOIN public.topic_progress tpr ON tp.id = tpr.topic_id
      WHERE tp.module_id = p_module_id
        AND tpr.user_id = p_user_id
        AND tpr.status = 'completed'
      GROUP BY tp.id
      HAVING COUNT(t.id) = 0
  ) as passed_info_topics;

  -- If all tasks and all info topics are passed, increment modules completed
  IF (v_total_tasks > 0 OR v_total_info_topics > 0) 
     AND v_total_tasks = v_passed_tasks 
     AND v_total_info_topics = v_passed_info_topics THEN
    -- Calling the renamed function
    PERFORM public.increment_modules_completed(p_user_id);
  END IF;
END;
$$;
