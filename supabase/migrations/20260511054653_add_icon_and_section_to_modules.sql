ALTER TABLE public.modules ADD COLUMN icon text DEFAULT 'file'::text;
ALTER TABLE public.modules ADD COLUMN section text DEFAULT 'GENERAL'::text;
