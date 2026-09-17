CREATE TYPE "public"."actor_type" AS ENUM('user', 'developer');--> statement-breakpoint
CREATE TYPE "public"."log_status" AS ENUM('SUCCESS', 'FAILURE', 'PENDING');--> statement-breakpoint
CREATE TYPE "public"."log_type" AS ENUM('API_OPERATION', 'AUTH', 'AUDIT', 'SYSTEM');--> statement-breakpoint
CREATE TABLE "logs" (
	"id_log" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "log_status" DEFAULT 'SUCCESS' NOT NULL,
	"type" "log_type" NOT NULL,
	"description" varchar(255) NOT NULL,
	"actor_type" "actor_type",
	"actor_id" uuid,
	"entity_type" varchar(100),
	"entity_id" varchar(100),
	"id_application" uuid,
	"id_user" uuid,
	"id_tenant" uuid,
	"id_developer" uuid,
	"ip_address" varchar(45),
	"endpoint" varchar(255),
	"method" varchar(10),
	"duration_ms" integer,
	"metadata" jsonb
);
--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE set null ON UPDATE no action;