import { Module } from "@nestjs/common";
import { ApplicationController } from "./applications.controller";
import { ApplicationsService } from "./applications.service";
import { DatabaseModule } from "../database/database.module";

@Module({
    imports: [DatabaseModule],
    controllers: [ApplicationController],
    providers: [ApplicationsService]
})

export class ApplicationModule {}