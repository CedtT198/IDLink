import { Module } from "@nestjs/common";
import { TenantsService } from "./tenants.service";
import { TenantsController } from "./tenants.controller";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";

@Module({
    imports: [DatabaseModule, HydraModule],
    controllers: [TenantsController],
    providers: [TenantsService],
    exports: [TenantsService]
})
export class TenantsModule{}