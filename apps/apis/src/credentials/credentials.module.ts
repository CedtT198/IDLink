import { Module } from "@nestjs/common";
import { CredentialsService } from "./credentials.service";
import { DatabaseModule } from "../database/database.module";

@Module({
    imports: [DatabaseModule],
    providers: [CredentialsService],
    exports: [CredentialsService],
})

export class CredentialsModule {}