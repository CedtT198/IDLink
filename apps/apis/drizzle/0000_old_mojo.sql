CREATE TYPE "public"."developer_tenant_role" AS ENUM('owner', 'admin', 'member');--> statement-breakpoint
CREATE TABLE "environment" (
	"id_environment" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "application_type" (
	"id_application_type" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "developers" (
	"id_developer" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"name" varchar(50),
	"first_name" varchar(50),
	"phone_number" varchar(20),
	"avatar_url" varchar(500),
	"latest_log" timestamp with time zone DEFAULT now(),
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "developers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id_tenant" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"friendly_name" varchar(50) NOT NULL,
	"logo" varchar(500),
	"is_current" boolean DEFAULT false NOT NULL,
	"id_environment" uuid NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "developers_tenant" (
	"id_developer" uuid NOT NULL,
	"id_tenant" uuid NOT NULL,
	"role" "developer_tenant_role" DEFAULT 'member' NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "developers_tenant_id_developer_id_tenant_pk" PRIMARY KEY("id_developer","id_tenant")
);
--> statement-breakpoint
CREATE TABLE "dev_credentials" (
	"id_credential" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_developer" uuid NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"algorithm" varchar(20) DEFAULT 'argon2id' NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dev_credentials_id_developer_unique" UNIQUE("id_developer"),
	CONSTRAINT "dev_credentials_password_hash_unique" UNIQUE("password_hash")
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id_application" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"client_id" varchar(50) NOT NULL,
	"client_secret" varchar(500) NOT NULL,
	"description" varchar(500),
	"domain" varchar(100) NOT NULL,
	"logo" varchar(500),
	"redirect_uris" text[] NOT NULL,
	"is_using_mfa" boolean DEFAULT false NOT NULL,
	"is_using_password_less" boolean DEFAULT false NOT NULL,
	"is_using_social_connection" boolean DEFAULT false NOT NULL,
	"id_tenant" uuid NOT NULL,
	"id_application_type" uuid NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id_role" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_application" uuid NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" varchar(500)
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id_user" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"name" varchar(50),
	"first_name" varchar(50),
	"phone_number" varchar(20),
	"avatar_url" varchar(500),
	"latest_log" timestamp with time zone DEFAULT now(),
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "users_application" (
	"id_user" uuid NOT NULL,
	"id_application" uuid NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_application_id_user_id_application_pk" PRIMARY KEY("id_user","id_application")
);
--> statement-breakpoint
CREATE TABLE "roles_user" (
	"id_user" uuid NOT NULL,
	"id_role" uuid NOT NULL,
	CONSTRAINT "roles_user_id_user_id_role_pk" PRIMARY KEY("id_user","id_role")
);
--> statement-breakpoint
CREATE TABLE "users_connection" (
	"id_connection" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_user" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"provider_id" varchar(255) NOT NULL,
	"email_at_provider" varchar(255),
	"raw_profile" jsonb,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_connection_id_user_provider_unique" UNIQUE("id_user","provider"),
	CONSTRAINT "users_connection_provider_provider_id_unique" UNIQUE("provider","provider_id")
);
--> statement-breakpoint
CREATE TABLE "user_credentials" (
	"id_credential" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_user" uuid NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"algorithm" varchar(20) DEFAULT 'argon2id' NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_credentials_id_user_unique" UNIQUE("id_user"),
	CONSTRAINT "user_credentials_password_hash_unique" UNIQUE("password_hash")
);
--> statement-breakpoint
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_id_environment_environment_id_environment_fk" FOREIGN KEY ("id_environment") REFERENCES "public"."environment"("id_environment") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "developers_tenant" ADD CONSTRAINT "developers_tenant_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "developers_tenant" ADD CONSTRAINT "developers_tenant_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dev_credentials" ADD CONSTRAINT "dev_credentials_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_id_application_type_application_type_id_application_type_fk" FOREIGN KEY ("id_application_type") REFERENCES "public"."application_type"("id_application_type") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_application" ADD CONSTRAINT "users_application_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_application" ADD CONSTRAINT "users_application_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles_user" ADD CONSTRAINT "roles_user_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles_user" ADD CONSTRAINT "roles_user_id_role_roles_id_role_fk" FOREIGN KEY ("id_role") REFERENCES "public"."roles"("id_role") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_connection" ADD CONSTRAINT "users_connection_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_credentials" ADD CONSTRAINT "user_credentials_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;