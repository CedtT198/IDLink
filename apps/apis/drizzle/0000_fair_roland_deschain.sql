CREATE TYPE "public"."developer_tenant_role" AS ENUM('owner', 'admin', 'member');--> statement-breakpoint
CREATE TYPE "public"."subscription_status" AS ENUM('active', 'canceled', 'past_due');--> statement-breakpoint
CREATE TYPE "public"."actor_type" AS ENUM('user', 'developer');--> statement-breakpoint
CREATE TYPE "public"."log_status" AS ENUM('SUCCESS', 'FAILURE', 'PENDING');--> statement-breakpoint
CREATE TYPE "public"."log_type" AS ENUM('API_OPERATION', 'AUTH', 'SYSTEM', 'SECURITY');--> statement-breakpoint
CREATE TABLE "environment" (
	"id_environment" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"img" varchar(500) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "application_type" (
	"id_application_type" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" varchar(500),
	"img" varchar(500) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "developers" (
	"id_developer" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255),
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
	"use_mfa_mail" boolean DEFAULT false NOT NULL,
	"use_mfa_phone_message" boolean DEFAULT false NOT NULL,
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
CREATE TABLE "feedbacks" (
	"id_feedback" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_developer" uuid NOT NULL,
	"comment" varchar(500) NOT NULL,
	"email" varchar(255) NOT NULL,
	"rating" integer NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "external_providers" (
	"id_external_providers" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" varchar(500) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "application_connections" (
	"id_external_providers" uuid NOT NULL,
	"id_application" uuid NOT NULL,
	CONSTRAINT "application_connections_id_external_providers_id_application_pk" PRIMARY KEY("id_external_providers","id_application")
);
--> statement-breakpoint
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
CREATE TABLE "email_template" (
	"id_email_template" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_tenant" uuid NOT NULL,
	"content" jsonb NOT NULL,
	"colors" jsonb NOT NULL,
	"style" jsonb NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "login_designs" (
	"id_login_design" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_tenant" uuid NOT NULL,
	"colors" jsonb NOT NULL,
	"fonts" jsonb NOT NULL,
	"borders" jsonb NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "login_designs_tenant_unique" UNIQUE("id_tenant")
);
--> statement-breakpoint
CREATE TABLE "feature_sections" (
	"id_feature_section" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(100) NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "feature_sections_position_unique" UNIQUE("position")
);
--> statement-breakpoint
CREATE TABLE "features" (
	"id_feature" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_feature_section" uuid NOT NULL,
	"label" varchar(150) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "features_section_position_unique" UNIQUE("id_feature_section","position")
);
--> statement-breakpoint
CREATE TABLE "plan_features" (
	"id_plan" uuid NOT NULL,
	"id_feature" uuid NOT NULL,
	"value" jsonb NOT NULL,
	CONSTRAINT "plan_features_id_plan_id_feature_pk" PRIMARY KEY("id_plan","id_feature")
);
--> statement-breakpoint
CREATE TABLE "plan_includes" (
	"id_plan_include" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_plan" uuid NOT NULL,
	"label" varchar(200) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "plan_includes_plan_position_unique" UNIQUE("id_plan","position")
);
--> statement-breakpoint
CREATE TABLE "plans" (
	"id_plan" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(30) NOT NULL,
	"name" varchar(50) NOT NULL,
	"price_cents" integer DEFAULT 0 NOT NULL,
	"currency" varchar(3) DEFAULT 'usd' NOT NULL,
	"audience" varchar(200) NOT NULL,
	"rank" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "plans_code_unique" UNIQUE("code"),
	CONSTRAINT "plans_rank_unique" UNIQUE("rank")
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id_subscription" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"id_developer" uuid NOT NULL,
	"id_plan" uuid NOT NULL,
	"status" "subscription_status" DEFAULT 'active' NOT NULL,
	"start_date" timestamp with time zone DEFAULT now() NOT NULL,
	"current_period_end" timestamp with time zone,
	"cancel_at_period_end" boolean DEFAULT false NOT NULL,
	"creation_date" timestamp with time zone DEFAULT now() NOT NULL,
	"update_date" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subscriptions_id_developer_unique" UNIQUE("id_developer")
);
--> statement-breakpoint
CREATE TABLE "mfa" (
	"id_mfa" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"description" varchar(500),
	"img" varchar(500) NOT NULL,
	CONSTRAINT "mfa_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id_user" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255),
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
ALTER TABLE "tenants" ADD CONSTRAINT "tenants_id_environment_environment_id_environment_fk" FOREIGN KEY ("id_environment") REFERENCES "public"."environment"("id_environment") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "developers_tenant" ADD CONSTRAINT "developers_tenant_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "developers_tenant" ADD CONSTRAINT "developers_tenant_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dev_credentials" ADD CONSTRAINT "dev_credentials_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedbacks" ADD CONSTRAINT "feedbacks_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_connections" ADD CONSTRAINT "application_connections_id_external_providers_external_providers_id_external_providers_fk" FOREIGN KEY ("id_external_providers") REFERENCES "public"."external_providers"("id_external_providers") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "application_connections" ADD CONSTRAINT "application_connections_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "developers_connection" ADD CONSTRAINT "developers_connection_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_id_application_type_application_type_id_application_type_fk" FOREIGN KEY ("id_application_type") REFERENCES "public"."application_type"("id_application_type") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles" ADD CONSTRAINT "roles_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_template" ADD CONSTRAINT "email_template_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "login_designs" ADD CONSTRAINT "login_designs_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "features" ADD CONSTRAINT "features_id_feature_section_feature_sections_id_feature_section_fk" FOREIGN KEY ("id_feature_section") REFERENCES "public"."feature_sections"("id_feature_section") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_features" ADD CONSTRAINT "plan_features_id_plan_plans_id_plan_fk" FOREIGN KEY ("id_plan") REFERENCES "public"."plans"("id_plan") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_features" ADD CONSTRAINT "plan_features_id_feature_features_id_feature_fk" FOREIGN KEY ("id_feature") REFERENCES "public"."features"("id_feature") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plan_includes" ADD CONSTRAINT "plan_includes_id_plan_plans_id_plan_fk" FOREIGN KEY ("id_plan") REFERENCES "public"."plans"("id_plan") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_id_plan_plans_id_plan_fk" FOREIGN KEY ("id_plan") REFERENCES "public"."plans"("id_plan") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_application" ADD CONSTRAINT "users_application_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_application" ADD CONSTRAINT "users_application_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles_user" ADD CONSTRAINT "roles_user_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roles_user" ADD CONSTRAINT "roles_user_id_role_roles_id_role_fk" FOREIGN KEY ("id_role") REFERENCES "public"."roles"("id_role") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users_connection" ADD CONSTRAINT "users_connection_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_credentials" ADD CONSTRAINT "user_credentials_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_application_applications_id_application_fk" FOREIGN KEY ("id_application") REFERENCES "public"."applications"("id_application") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_user_users_id_user_fk" FOREIGN KEY ("id_user") REFERENCES "public"."users"("id_user") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_tenant_tenants_id_tenant_fk" FOREIGN KEY ("id_tenant") REFERENCES "public"."tenants"("id_tenant") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "logs" ADD CONSTRAINT "logs_id_developer_developers_id_developer_fk" FOREIGN KEY ("id_developer") REFERENCES "public"."developers"("id_developer") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "plan_features_feature_idx" ON "plan_features" USING btree ("id_feature");