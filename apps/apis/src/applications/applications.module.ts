import { Module } from "@nestjs/common";
import { ApplicationsController } from "./applications.controller";
import { ApplicationsService } from "./applications.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { ApplicationTypeModule } from "../application-type/application-type.module";

@Module({
    imports: [DatabaseModule, HydraModule, ApplicationTypeModule],
    controllers: [ApplicationsController],
    providers: [ApplicationsService],
    exports: [ApplicationsService]
})

export class ApplicationModule {}