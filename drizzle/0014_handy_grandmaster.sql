ALTER TABLE "projects" ADD COLUMN "draft_website_url" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "published_website_url" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "draft_github_url" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "published_github_url" text;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "draft_show_website" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "published_show_website" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "draft_show_github" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "published_show_github" boolean DEFAULT true NOT NULL;