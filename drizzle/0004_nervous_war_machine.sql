DROP INDEX "project_publications_project_locale_unique";--> statement-breakpoint
ALTER TABLE "project_publications" DROP CONSTRAINT "project_publications_pkey";--> statement-breakpoint
ALTER TABLE "project_publications" ADD CONSTRAINT "project_publications_project_id_locale_pk" PRIMARY KEY("project_id","locale");
