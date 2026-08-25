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

@Module({
    imports: [CredentialsModule, HydraModule, UsersModule, RolesModule, PassportModule.register({ defaultStrategy: 'jwt' })],
    controllers: [AuthController, ConsentController],
    providers: [HydraIntrospectionGuard, JwtStrategy, GoogleStrategy],
    exports: [HydraIntrospectionGuard, PassportModule]
})
export class AuthModule {}