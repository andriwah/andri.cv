ALTER TABLE "projects" ADD COLUMN "published_sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
UPDATE "projects" SET "published_sort_order" = "sort_order";
