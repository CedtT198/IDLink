import { Module } from "@nestjs/common";
import { CredentialsService } from "./credentials.service";
import { DatabaseModule } from "../database/database.module";
import { LogsModule } from "../logs/logs.module";
import { LogsService } from "../logs/logs.service";

@Module({
    imports: [DatabaseModule, LogsModule],
    providers: [CredentialsService, LogsService],
    exports: [CredentialsService],
})

export class CredentialsModule {}