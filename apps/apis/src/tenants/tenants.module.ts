import { forwardRef, Module } from "@nestjs/common";
import { TenantsService } from "./tenants.service";
import { TenantsController } from "./tenants.controller";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { ApplicationModule } from "../applications/applications.module";
import { UsersModule } from "../users/users.module";
import { DevelopersTenantService } from "../tenant-developers/developers-tenant.service";
import { LogsService } from "../logs/logs.service";
import { LogsModule } from "../logs/logs.module";

@Module({
    imports: [DatabaseModule, HydraModule, ApplicationModule, forwardRef(() => UsersModule), LogsModule],
    controllers: [TenantsController],
    providers: [TenantsService, DevelopersTenantService, LogsService],
    exports: [TenantsService, DevelopersTenantService]
})
export class TenantsModule{}