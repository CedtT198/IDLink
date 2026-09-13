import { forwardRef, Module } from "@nestjs/common";
import { TenantsService } from "./tenants.service";
import { TenantsController } from "./tenants.controller";
import { DatabaseModule } from "../database/database.module";
import { HydraModule } from "../hydra/hydra.module";
import { ApplicationModule } from "../applications/applications.module";
import { UsersModule } from "../users/users.module";

@Module({
    imports: [DatabaseModule, HydraModule, ApplicationModule, forwardRef(() => UsersModule)],
    controllers: [TenantsController],
    providers: [TenantsService],
    exports: [TenantsService]
})
export class TenantsModule{}