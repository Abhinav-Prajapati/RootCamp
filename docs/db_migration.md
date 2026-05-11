# Supabase Migrations Guide

This project uses the Supabase CLI to track database changes via version control. Please do not make schema changes directly in the Supabase web dashboard.

Whenever you need to change your database (e.g., add a column, create a table), follow this exact loop:

### 1. Create a Migration File
Generate a blank SQL file by running:
```bash
npx supabase migration new <descriptive_name>
```
*(Example: `npx supabase migration new add_user_avatar`)*

### 2. Write Your SQL
Open the newly generated `.sql` file inside the `supabase/migrations/` folder and write your SQL:
```sql
ALTER TABLE users ADD COLUMN avatar_url TEXT;
```

### 3. Push to the Live Database
Apply the migration to your remote database securely:
```bash
npm run supabase:push
```

### 4. Update TypeScript Types
Instantly regenerate your React app's types so VS Code autocomplete knows about your new column:
```bash
npm run supabase:types
```

---

## How to Undo a Mistake

**If you HAVEN'T pushed it yet:**
Just delete the `.sql` file from your `supabase/migrations/` folder. It never happened!

**If you ALREADY pushed it:**
Supabase uses an "append-only" philosophy for live databases to prevent accidental data loss. To undo a pushed migration, you must roll forward by creating a *new* migration that reverses the action.

1. `npx supabase migration new revert_previous_change`
2. Write the reverse SQL (e.g., `ALTER TABLE users DROP COLUMN avatar_url;`)
3. Run `npm run supabase:push`
4. Run `npm run supabase:types`