import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { CredentialsModule } from "../credentials/credentials.module";
import { HydraModule } from "../hydra/hydra.module";
import { ConsentController } from "./consent.controller";
import { HydraIntrospectionGuard } from "./guards/hydra-introspection.guard";
import { RolesModule } from "../roles/roles.module";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { PassportModule } from "@nestjs/passport";
import { UsersModule } from "../users/users.module";
import { GoogleStrategy } from "./strategies/google.strategy";
import { RedisModule } from "./redis/redis.module";
import { ApplicationModule } from "../applications/applications.module";
import { OauthController } from "./oauth.controller";
import { LogsModule } from "../logs/logs.module";
import { LogsService } from "../logs/logs.service";
import { DatabaseModule } from "../database/database.module";

@Module({
    imports: [CredentialsModule,
        HydraModule,
        UsersModule,
        RolesModule,
        PassportModule.register({ defaultStrategy: 'jwt' }),
        RedisModule,
        ApplicationModule,
        LogsModule,
        DatabaseModule
    ],
    controllers: [AuthController, ConsentController, OauthController],
    providers: [HydraIntrospectionGuard, JwtStrategy, GoogleStrategy, OauthController, LogsService],
    exports: [HydraIntrospectionGuard, PassportModule]
})
export class AuthModule {}