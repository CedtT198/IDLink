import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { CredentialsModule } from "../credentials/credentials.module";
import { HydraModule } from "../hydra/hydra.module";
import { ConsentController } from "./consent.controller";

@Module({
    imports: [CredentialsModule, HydraModule],
    controllers: [AuthController, ConsentController]
})
export class AuthModule {}