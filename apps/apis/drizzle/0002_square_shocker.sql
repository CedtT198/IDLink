ALTER TABLE "environment" ALTER COLUMN "name" SET DATA TYPE varchar(500);--> statement-breakpoint
ALTER TABLE "application_type" ALTER COLUMN "name" SET DATA TYPE varchar(500);--> statement-breakpoint
ALTER TABLE "application_connections" DROP COLUMN "is_used";