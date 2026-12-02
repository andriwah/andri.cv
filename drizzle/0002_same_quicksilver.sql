CREATE TYPE "public"."project_locale" AS ENUM('id', 'en');--> statement-breakpoint
CREATE TABLE "project_drafts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"locale" "project_locale" NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"slug" text DEFAULT '' NOT NULL,
	"body" jsonb DEFAULT '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project_publications" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"locale" "project_locale" NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"slug" text NOT NULL,
	"body" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"sort_order" text DEFAULT '0' NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"published_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "project_drafts" ADD CONSTRAINT "project_drafts_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_publications" ADD CONSTRAINT "project_publications_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "project_drafts_project_locale_unique" ON "project_drafts" USING btree ("project_id","locale");--> statement-breakpoint
CREATE UNIQUE INDEX "project_drafts_locale_slug_unique" ON "project_drafts" USING btree ("locale","slug");--> statement-breakpoint
CREATE INDEX "project_drafts_project_idx" ON "project_drafts" USING btree ("project_id");--> statement-breakpoint
CREATE UNIQUE INDEX "project_publications_locale_slug_unique" ON "project_publications" USING btree ("locale","slug");--> statement-breakpoint
CREATE UNIQUE INDEX "project_publications_project_locale_unique" ON "project_publications" USING btree ("project_id","locale");