import { Module } from "@nestjs/common";
import { RolesService } from "./roles.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { RolesController } from "./roles.controller";
import { ApplicationModule } from "../applications/applications.module";
import { LogsModule } from "../logs/logs.module";
import { DevelopersTenantModule } from "../tenant-developers/developers-tenant.module";

@Module({
    imports: [DatabaseModule, HydraModule, ApplicationModule, LogsModule, DevelopersTenantModule],
    controllers: [RolesController],
    providers: [RolesService],
    exports: [RolesService]
})
export class RolesModule{}