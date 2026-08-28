ALTER TABLE "users_connection" DROP CONSTRAINT "unique_provider_identity";--> statement-breakpoint
ALTER TABLE "users_connection" ADD CONSTRAINT "users_connection_id_user_provider_unique" UNIQUE("id_user","provider");--> statement-breakpoint
ALTER TABLE "users_connection" ADD CONSTRAINT "users_connection_provider_provider_id_unique" UNIQUE("provider","provider_id");