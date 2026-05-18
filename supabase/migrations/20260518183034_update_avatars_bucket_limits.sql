UPDATE storage.buckets
SET
    file_size_limit = 2097152, -- 2 MB in bytes
    allowed_mime_types = ARRAY ['image/*'] -- Allows all image formats including GIF, JPEG, PNG, WEBP
WHERE
    id = 'avatars';