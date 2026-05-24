ALTER TABLE public.tasks
ADD COLUMN is_ctf BOOLEAN DEFAULT false,
ADD COLUMN ctf_flag TEXT;
