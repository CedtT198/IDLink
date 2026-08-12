import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { CredentialsModule } from "../credentials/credentials.module";

@Module({
    imports: [CredentialsModule],
    controllers: [AuthController]
})
export class AuthModule {}