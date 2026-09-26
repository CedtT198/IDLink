import { Module } from "@nestjs/common";
import { CredentialsService } from "./credentials.service";
import { DatabaseModule } from "../database/database.module";
import { LogsModule } from "../logs/logs.module";

@Module({
    imports: [
        DatabaseModule,
        LogsModule
    ],
    providers: [CredentialsService],
    exports: [CredentialsService],
})

export class CredentialsModule {}