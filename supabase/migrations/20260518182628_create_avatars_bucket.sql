-- 1. Create the bucket (set to public)
INSERT INTO
    storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Allow public access to view/read the files
CREATE POLICY "Avatar images are publicly accessible." ON storage.objects FOR
SELECT USING (bucket_id = 'avatars');

-- 3. Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload avatars." ON storage.objects FOR INSERT TO authenticated
WITH
    CHECK (bucket_id = 'avatars');

-- 4. Allow users to update/overwrite their own files
CREATE POLICY "Users can update their own avatars." ON storage.objects FOR
UPDATE TO authenticated USING (auth.uid () = owner)
WITH
    CHECK (bucket_id = 'avatars');

-- 5. Allow users to delete their own files
CREATE POLICY "Users can delete their own avatars." ON storage.objects FOR DELETE TO authenticated USING (auth.uid () = owner);