-- Add add_terminal_by_default column to topics table
-- When true, a terminal will be shown for this topic even if it has no tasks.
ALTER TABLE topics
  ADD COLUMN IF NOT EXISTS add_terminal_by_default boolean NOT NULL DEFAULT false;
