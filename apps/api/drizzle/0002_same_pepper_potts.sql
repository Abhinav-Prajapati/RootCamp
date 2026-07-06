ALTER TABLE "user" ADD COLUMN "linux_experience" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "primary_goal" text;--> statement-breakpoint
ALTER TABLE "modules" ADD COLUMN "theme_color" text DEFAULT '#10b981';--> statement-breakpoint
ALTER TABLE "modules" ADD COLUMN "image_url" text;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "solution" text;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "hints" json DEFAULT '[]'::json;