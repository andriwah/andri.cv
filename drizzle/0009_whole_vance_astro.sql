CREATE TYPE "public"."media_kind" AS ENUM('project_image', 'cv_pdf');--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "media_kind" NOT NULL,
	"storage_key" text NOT NULL,
	"original_name" text NOT NULL,
	"mime_type" text NOT NULL,
	"byte_size" integer NOT NULL,
	"width" integer,
	"height" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_assets_storage_key_unique" UNIQUE("storage_key"),
	CONSTRAINT "media_assets_size_positive" CHECK ("media_assets"."byte_size" > 0),
	CONSTRAINT "media_assets_image_dimensions" CHECK (("media_assets"."kind" = 'cv_pdf' AND "media_assets"."width" IS NULL AND "media_assets"."height" IS NULL) OR ("media_assets"."kind" = 'project_image' AND "media_assets"."width" > 0 AND "media_assets"."height" > 0))
);
--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD COLUMN "cv_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD COLUMN "cv_media_id" uuid;--> statement-breakpoint
ALTER TABLE "project_drafts" ADD COLUMN "cover_alt" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "project_publications" ADD COLUMN "cover_alt" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "draft_cover_media_id" uuid;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "published_cover_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD CONSTRAINT "profile_drafts_cv_media_id_media_assets_id_fk" FOREIGN KEY ("cv_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD CONSTRAINT "profile_publications_cv_media_id_media_assets_id_fk" FOREIGN KEY ("cv_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_draft_cover_media_id_media_assets_id_fk" FOREIGN KEY ("draft_cover_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_published_cover_media_id_media_assets_id_fk" FOREIGN KEY ("published_cover_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;