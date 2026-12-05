ALTER TABLE "media_assets" DROP CONSTRAINT "media_assets_image_dimensions";--> statement-breakpoint
ALTER TABLE "media_assets" ALTER COLUMN "kind" SET DATA TYPE varchar(24);--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD COLUMN "logo_light_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD COLUMN "logo_dark_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD COLUMN "home_image_one_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD COLUMN "home_image_two_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD COLUMN "logo_light_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD COLUMN "logo_dark_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD COLUMN "home_image_one_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD COLUMN "home_image_two_media_id" uuid;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD CONSTRAINT "profile_drafts_logo_light_media_id_media_assets_id_fk" FOREIGN KEY ("logo_light_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD CONSTRAINT "profile_drafts_logo_dark_media_id_media_assets_id_fk" FOREIGN KEY ("logo_dark_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD CONSTRAINT "profile_drafts_home_image_one_media_id_media_assets_id_fk" FOREIGN KEY ("home_image_one_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_drafts" ADD CONSTRAINT "profile_drafts_home_image_two_media_id_media_assets_id_fk" FOREIGN KEY ("home_image_two_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD CONSTRAINT "profile_publications_logo_light_media_id_media_assets_id_fk" FOREIGN KEY ("logo_light_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD CONSTRAINT "profile_publications_logo_dark_media_id_media_assets_id_fk" FOREIGN KEY ("logo_dark_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD CONSTRAINT "profile_publications_home_image_one_media_id_media_assets_id_fk" FOREIGN KEY ("home_image_one_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_publications" ADD CONSTRAINT "profile_publications_home_image_two_media_id_media_assets_id_fk" FOREIGN KEY ("home_image_two_media_id") REFERENCES "public"."media_assets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_image_dimensions" CHECK (("media_assets"."kind" = 'cv_pdf' AND "media_assets"."width" IS NULL AND "media_assets"."height" IS NULL) OR ("media_assets"."kind" IN ('project_image', 'logo_image', 'home_image') AND "media_assets"."width" > 0 AND "media_assets"."height" > 0));--> statement-breakpoint
DROP TYPE "public"."media_kind";