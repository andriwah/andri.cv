CREATE TABLE "project_slug_history" (
	"project_id" uuid NOT NULL,
	"locale" "project_locale" NOT NULL,
	"slug" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "project_slug_history_locale_slug_pk" PRIMARY KEY("locale","slug")
);
--> statement-breakpoint
ALTER TABLE "project_drafts" ADD COLUMN "seo_title" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "project_drafts" ADD COLUMN "seo_description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "project_publications" ADD COLUMN "seo_title" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "project_publications" ADD COLUMN "seo_description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "project_slug_history" ADD CONSTRAINT "project_slug_history_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
INSERT INTO "project_slug_history" ("project_id", "locale", "slug")
SELECT "project_id", "locale", "slug" FROM "project_publications"
ON CONFLICT ("locale", "slug") DO NOTHING;--> statement-breakpoint
CREATE INDEX "project_slug_history_project_locale_idx" ON "project_slug_history" USING btree ("project_id","locale");
