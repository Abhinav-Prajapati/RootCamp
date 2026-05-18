-- Up Migration: Remove updated_at from increment_user_xp
CREATE OR REPLACE FUNCTION public.increment_user_xp(p_user_id UUID, p_xp_amount INTEGER)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET total_xp = total_xp + p_xp_amount
  WHERE id = p_user_id;
END;
$$;