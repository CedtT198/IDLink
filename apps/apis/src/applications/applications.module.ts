import { Module } from "@nestjs/common";
import { ApplicationsController } from "./applications.controller";
import { ApplicationsService } from "./applications.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { ApplicationTypeService } from "./type/application-type.service";
import { LogsModule } from "../logs/logs.module";
import { LogsService } from "../logs/logs.service";
import { TenantsModule } from "../tenants/tenants.module";

@Module({
    imports: [DatabaseModule, HydraModule, LogsModule, TenantsModule],
    controllers: [ApplicationsController],
    providers: [ApplicationsService, ApplicationTypeService, LogsService],
    exports: [ApplicationsService, ApplicationTypeService]
})

export class ApplicationModule {}