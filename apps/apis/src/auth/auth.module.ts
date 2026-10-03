import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { CredentialsModule } from "../credentials/credentials.module";
import { HydraModule } from "../hydra/hydra.module";
import { ConsentController } from "./consent.controller";
import { RolesModule } from "../roles/roles.module";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { PassportModule } from "@nestjs/passport";
import { UsersModule } from "../users/users.module";
import { GoogleStrategy } from "./strategies/google.strategy";
import { RedisModule } from "./redis/redis.module";
import { ApplicationModule } from "../applications/applications.module";
import { OauthController } from "./oauth.controller";
import { LogsModule } from "../logs/logs.module";
import { DatabaseModule } from "../database/database.module";
import { TenantGuard } from "./guards/tenant.guard";
import { DevelopersTenantModule } from "../tenant-developers/developers-tenant.module";
import { ConnectionModule } from "../connections/connection.module";
import { FacebookStrategy } from "./strategies/facebook.strategy";
import { HydraAnyIntrospectionGuard } from "./guards/hydra-any-introspection.guard";
import { HydraDeveloperIntrospectionGuard } from "./guards/hydra-developer-introspection.guard";
import { HydraPublicIntrospectionGuard } from "./guards/hydra-public-introspection.guard";

@Module({
    imports: [
        CredentialsModule,
        HydraModule,
        UsersModule,
        RolesModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        RedisModule,
        ApplicationModule,
        LogsModule,
        DatabaseModule,
        DevelopersTenantModule,
        ConnectionModule
    ],  
    controllers: [AuthController, ConsentController, OauthController],
    providers: [HydraAnyIntrospectionGuard, HydraDeveloperIntrospectionGuard, HydraPublicIntrospectionGuard, TenantGuard, JwtStrategy, GoogleStrategy, FacebookStrategy, OauthController],
    exports: [HydraAnyIntrospectionGuard, HydraDeveloperIntrospectionGuard, HydraPublicIntrospectionGuard, TenantGuard, PassportModule]
})
export class AuthModule {}