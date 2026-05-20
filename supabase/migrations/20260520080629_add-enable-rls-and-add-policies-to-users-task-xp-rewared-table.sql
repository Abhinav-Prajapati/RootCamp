-- 1. Enable Row Level Security on the table
ALTER TABLE "public"."user_task_xp_awards" ENABLE ROW LEVEL SECURITY;

-- 2. Allow authenticated users to view only their own XP awards
CREATE POLICY "Users can view own xp awards" ON "public"."user_task_xp_awards" FOR
SELECT USING ((auth.uid () = user_id));