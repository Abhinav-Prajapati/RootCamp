CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claims        jsonb;
  user_role_val text;
BEGIN
  SELECT role::text
  INTO   user_role_val
  FROM   public.profiles
  WHERE  id = (event ->> 'user_id')::uuid; -- Fixed: 'user_id' instead of 'userId'

  -- Fallback: if profile row is missing for any reason, default to 'user'
  user_role_val := COALESCE(user_role_val, 'user');

  claims := event -> 'claims';
  claims := jsonb_set(claims, '{app_metadata,user_role}', to_jsonb(user_role_val));
  event  := jsonb_set(event, '{claims}', claims);

  RETURN event;
END;
$$;