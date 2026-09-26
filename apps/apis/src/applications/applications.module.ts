import { Module } from "@nestjs/common";
import { ApplicationsController } from "./applications.controller";
import { ApplicationsService } from "./applications.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { ApplicationTypeService } from "./type/application-type.service";
import { LogsModule } from "../logs/logs.module";
import { DevelopersTenantModule } from "../tenant-developers/developers-tenant.module";

@Module({
    imports: [DatabaseModule, HydraModule, LogsModule, DevelopersTenantModule],
    controllers: [ApplicationsController],
    providers: [ApplicationsService, ApplicationTypeService],
    exports: [ApplicationsService, ApplicationTypeService]
})

export class ApplicationModule {}