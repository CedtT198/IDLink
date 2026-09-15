\c postgres;
DROP DATABASE idlink;
CREATE DATABASE idlink OWNER postgres;
\c idlink;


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
CREATE TABLE "system_roles" (
	"id_system_roles" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "application_roles" (
	"id_application_roles" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_application" uuid NOT NULL,
	"name" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "credentials" (
	"id_credential" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_user" uuid NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"algorithm" varchar(20) DEFAULT 'argon2id' NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "credentials_id_user_unique" UNIQUE("id_user"),
	CONSTRAINT "credentials_password_hash_unique" UNIQUE("password_hash")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id_session" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_user" uuid NOT NULL,
	"ip_address" varchar(255),
	"user_agent" varchar(255),
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"last_activity_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tenants" (
	"id_tenant" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"is_using_sso" boolean DEFAULT false NOT NULL,
	"id_user" uuid NOT NULL,
	"id_environment" uuid NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id_application" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"client_id" varchar(50) NOT NULL,
	"description" varchar(500),
	"domain" varchar(100) NOT NULL,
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
CREATE TABLE "refresh_tokens" (
	"id_refresh_token" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_application" uuid NOT NULL,
	"id_user" uuid NOT NULL,
	"token_hash" varchar(255) NOT NULL,
	"is_revoked" boolean DEFAULT false NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "application_roles" ADD CONSTRAINT "application_roles_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "credentials" ADD CONSTRAINT "credentials_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_id_environment_environment_id_environment_fk" FOREIGN KEY ("id_environment") REFERENCES "public"."environment"("id_environment") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_id_application_type_application_type_id_application_type_fk" FOREIGN KEY ("id_application_type") REFERENCES "public"."application_type"("id_application_type") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;


-- Custom SQL migration file, put your code below! --

INSERT INTO environment (name) VALUES
  ('development'),
  ('production') 
ON CONFLICT DO NOTHING;

INSERT INTO application_type (name) VALUES
  ('Regular web application'),
  ('Single page application'), 
  ('Machine to machine')
ON CONFLICT DO NOTHING;

INSERT INTO roles (name) VALUES
  ('owner'),
  ('developer') 
ON CONFLICT DO NOTHING;


select * from roles r join applications a on r.id_application=a.id_application 
join tenants t on t.id_tenant=a.id_tenant;


-- maka user rehetra anaty tenant
select u.id_user, u.email, u.email_verified, u.name, u.first_name, u.phone_number, u.avatar_url, u.latest_log, u.creation_date, u.update_date
from users u join users_application ua on u.id_user=ua.id_user
join applications a on a.id_application=ua.id_application;

