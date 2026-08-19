import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { CredentialsModule } from "../credentials/credentials.module";
import { HydraModule } from "../hydra/hydra.module";
import { ConsentController } from "./consent.controller";
import { HydraIntrospectionGuard } from "./guards/hydra-introspection.guard";
import { RolesModule } from "../roles/roles.module";

@Module({
    imports: [CredentialsModule, HydraModule, RolesModule],
    controllers: [AuthController, ConsentController],
    providers: [HydraIntrospectionGuard],
    exports: [HydraIntrospectionGuard]
})
export class AuthModule {}