import { forwardRef, Module } from "@nestjs/common";
import { RolesService } from "./roles.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { RolesController } from "./roles.controller";
import { ApplicationModule } from "../applications/applications.module";
import { TenantsModule } from "../tenants/tenants.module";
import { LogsService } from "../logs/logs.service";
import { LogsModule } from "../logs/logs.module";

@Module({
    imports: [DatabaseModule, HydraModule, ApplicationModule, forwardRef(() => TenantsModule), LogsModule],
    controllers: [RolesController],
    providers: [RolesService, LogsService],
    exports: [RolesService]
})
export class RolesModule{}