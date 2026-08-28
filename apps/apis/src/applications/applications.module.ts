import { Module } from "@nestjs/common";
import { ApplicationController } from "./applications.controller";
import { ApplicationsService } from "./applications.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";

@Module({
    imports: [DatabaseModule, HydraModule],
    controllers: [ApplicationController],
    providers: [ApplicationsService],
    exports: [ApplicationsService]
})

export class ApplicationModule {}