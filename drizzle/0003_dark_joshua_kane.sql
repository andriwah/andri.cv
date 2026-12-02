ALTER TABLE "projects" ALTER COLUMN "sort_order" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "sort_order" SET DATA TYPE integer USING "sort_order"::integer;--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "sort_order" SET DEFAULT 0;
