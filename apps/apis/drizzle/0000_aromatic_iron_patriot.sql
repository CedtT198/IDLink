CREATE TABLE "users" (
	"id_user" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(50) NOT NULL,
	"first_name" varchar(50) NOT NULL,
	"phone_number" varchar(20),
	"connection" varchar(50),
	"latest_log" timestamp with time zone DEFAULT now(),
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "credentials" (
	"id_credential" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_user" uuid NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"algorithm" varchar(20) DEFAULT 'argon2id' NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "credentials_password_hash_unique" UNIQUE("password_hash")
);
