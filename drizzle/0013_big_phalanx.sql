ALTER TABLE "profile_drafts" ADD COLUMN "home_map_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD COLUMN "home_map_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD CONSTRAINT "profile_drafts_home_map_media_id_media_assets_id_fk" FOREIGN KEY ("home_map_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD CONSTRAINT "profile_publications_home_map_media_id_media_assets_id_fk" FOREIGN KEY ("home_map_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
UPDATE "profile_drafts" SET "content" = (("content" - 'education') - 'stack') - 'fullStackSince';--> statement-breakpoint
UPDATE "profile_publications" SET "content" = (("content" - 'education') - 'stack') - 'fullStackSince';