CREATE TABLE "profile_drafts" (
	"id" text PRIMARY KEY DEFAULT 'main' NOT NULL,
	"content" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile_publications" (
	"id" text PRIMARY KEY DEFAULT 'main' NOT NULL,
	"content" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
