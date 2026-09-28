CREATE TABLE "mfa" (
	"id_mfa" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(500) NOT NULL,
	"description" varchar(500),
	CONSTRAINT "mfa_name_unique" UNIQUE("name")
);
