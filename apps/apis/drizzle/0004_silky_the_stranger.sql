ALTER TABLE "tenants" ADD COLUMN "use_mfa_mail" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "use_mfa_phone_message" boolean DEFAULT false NOT NULL;