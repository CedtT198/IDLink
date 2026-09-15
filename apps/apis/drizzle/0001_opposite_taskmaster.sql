CREATE TABLE "feedbacks" (
	"id_feedback" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_developer" uuid NOT NULL,
	"comment" varchar(500) NOT NULL,
	"email" varchar(255) NOT NULL,
	"rating" integer NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "feedbacks" ADD CONSTRAINT "feedbacks_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;