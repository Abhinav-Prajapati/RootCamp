-- Up Migration: Remove updated_at from modules completed function
CREATE OR REPLACE FUNCTION public.increment_modules_completed(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET modules_completed = modules_completed + 1
  WHERE id = p_user_id;
END;
$$;