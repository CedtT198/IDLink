CREATE TABLE "developers_connection" (
	"id_connection" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_developer" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"provider_id" varchar(255) NOT NULL,
	"email_at_provider" varchar(255),
	"raw_profile" jsonb,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "developers_connection_id_developer_provider_unique" UNIQUE("id_developer","provider"),
	CONSTRAINT "developers_connection_provider_provider_id_unique" UNIQUE("provider","provider_id")
);
--> statement-breakpoint
ALTER TABLE "developers_connection" ADD CONSTRAINT "developers_connection_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;