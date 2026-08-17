ALTER TABLE "applications" ADD COLUMN "redirect_uris" text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "applications" DROP COLUMN "client_secret";