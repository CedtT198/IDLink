import { forwardRef, Module } from "@nestjs/common";
import { RolesService } from "./roles.service";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { RolesController } from "./roles.controller";
import { ApplicationModule } from "../applications/applications.module";
import { TenantsModule } from "../tenants/tenants.module";

@Module({
    imports: [DatabaseModule, HydraModule, ApplicationModule, forwardRef(() => TenantsModule)],
    controllers: [RolesController],
    providers: [RolesService],
    exports: [RolesService]
})
export class RolesModule{}