ALTER TABLE tasks ADD COLUMN setup_script text;
ALTER TABLE tasks ADD COLUMN cleanup_script text;
ALTER TABLE tasks ADD COLUMN has_setup boolean DEFAULT false;
