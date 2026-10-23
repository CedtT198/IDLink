import { forwardRef, Module } from "@nestjs/common";
import { DatabaseModule } from "../database/database.module";
import { LogsController } from "./logs.controller";
import { LogsService } from "./logs.service";
import { HydraModule } from "../hydra/hydra.module";
import { DevelopersTenantModule } from "../tenant-developers/developers-tenant.module";

@Module({
    imports: [DatabaseModule, HydraModule, forwardRef(() => DevelopersTenantModule)],
    controllers: [LogsController],
    providers: [LogsService],
    exports: [LogsService]
})
export class LogsModule {}