import { Module } from "@nestjs/common";
import { ApplicationsController } from "./applications.controller";
import { ApplicationsService } from "./applications.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { ApplicationTypeService } from "./type/application-type.service";

@Module({
    imports: [DatabaseModule, HydraModule],
    controllers: [ApplicationsController],
    providers: [ApplicationsService, ApplicationTypeService],
    exports: [ApplicationsService, ApplicationTypeService]
})

export class ApplicationModule {}